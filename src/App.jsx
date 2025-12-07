import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROJECT_TYPES } from './lib/projects';
import { calculateEstimate, generateSalesCopy } from './lib/calculator';
import { submitLead } from './lib/api';
import { ArrowRight, Check, MapPin, Calculator, Send, ChevronLeft, Layers, Info, UploadCloud as UploadIcon } from 'lucide-react';
import clsx from 'clsx';

function App() {
  const [step, setStep] = useState('address'); // address, select, questions, contact, results
  const [address, setAddress] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [answers, setAnswers] = useState({});
  const [contactInfo, setContactInfo] = useState({ name: '', email: '', phone: '' });
  const [result, setResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (address.length >= 5) setStep('select');
  };

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
    setStep('questions');
  };

  const handleAnswerChange = (qId, val) => {
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const handleQuestionsSubmit = () => {
    setStep('contact');
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Here we would submit to go high level
    const calcResult = calculateEstimate(selectedProject.id, { ...answers, address }, address);

    await submitLead({
      contact: contactInfo,
      answers: answers,
      address: address,
      projectType: selectedProject.id,
      estimate: calcResult
    });

    const copy = generateSalesCopy(selectedProject.id, { ...answers, address }, calcResult);

    setResult({ ...calcResult, copy });
    setIsSubmitting(false);
    setStep('results');
  };

  // Animation Variants
  const slideVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8">
      {/* 2-Column Layout for wider screens vs 1-col for mobile */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">

        {/* Left Panel: App Logic */}
        <div className="md:col-span-7 glass-panel p-8 min-h-[600px] flex flex-col relative overflow-hidden">
          {/* Header / Info Bar */}
          <div className="flex justify-between items-center mb-8 border-b border-[var(--border-subtle)] pb-4">
            <div className="flex items-center gap-2 text-[var(--accent-color)]">
              <Calculator size={20} />
              <span className="font-bold tracking-wide text-sm uppercase">MODRN Estimator</span>
            </div>
            {step !== 'address' && step !== 'results' && (
              <button onClick={() => setStep(step === 'questions' ? 'select' : 'address')} className="text-[var(--text-muted)] hover:text-white transition-colors flex items-center gap-1 text-sm">
                <ChevronLeft size={16} /> Back
              </button>
            )}
          </div>

          <AnimatePresence mode="wait">

            {/* STEP 1: ADDRESS */}
            {step === 'address' && (
              <motion.div key="address" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="flex-1 flex flex-col justify-center">
                <h1 className="heading-xl">Where is your project located?</h1>
                <p className="text-[var(--text-muted)] mb-6 text-lg">Enter your full address to unlock satellite analysis and local pricing.</p>
                <form onSubmit={handleAddressSubmit} className="space-y-4">
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="123 Example St, City, State"
                      className="input-field pl-12 text-lg h-16"
                      minLength={5}
                      autoFocus
                    />
                  </div>
                  <button type="submit" disabled={address.length < 5} className="btn-primary w-full h-14 text-lg flex items-center justify-center gap-2 group">
                    Analyze Property <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>
              </motion.div>
            )}

            {/* STEP 2: PROJECT SELECTION */}
            {step === 'select' && (
              <motion.div key="select" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="flex-1">
                <h2 className="heading-xl text-3xl">What are you building?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                  {PROJECT_TYPES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleProjectSelect(p)}
                      className="flex flex-col items-center justify-center p-4 rounded-xl border border-[var(--border-subtle)] bg-[rgba(15,23,42,0.3)] hover:bg-[var(--primary-color)] hover:border-transparent transition-all group text-center"
                    >
                      <p.icon size={32} className="mb-3 text-[var(--text-muted)] group-hover:text-white transition-colors" strokeWidth={1.5} />
                      <h3 className="font-bold text-base">{p.label}</h3>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* STEP 3: QUESTIONS */}
            {step === 'questions' && selectedProject && (
              <motion.div key="questions" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="flex-1">
                <h2 className="heading-xl text-2xl">Tell us about your {selectedProject.label}</h2>
                <div className="space-y-6 mt-6">
                  {selectedProject.questions.map((q) => (
                    <div key={q.id}>
                      <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">{q.label}</label>
                      {q.type === 'choice' ? (
                        <div className="grid grid-cols-2 gap-2">
                          {q.options.map(opt => (
                            <button
                              key={opt.value}
                              onClick={() => handleAnswerChange(q.id, opt.value)}
                              className={clsx(
                                "p-3 rounded-lg text-sm border transition-all text-left",
                                answers[q.id] === opt.value
                                  ? "bg-[var(--primary-color)] border-transparent text-white"
                                  : "bg-[rgba(15,23,42,0.5)] border-[var(--border-subtle)] hover:border-[var(--secondary-color)]"
                              )}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <input
                          type="number"
                          className="input-field"
                          placeholder={q.placeholder}
                          value={answers[q.id] || ''}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                        />
                      )}
                    </div>
                  ))}

                  <button onClick={handleQuestionsSubmit} className="btn-primary w-full mt-8">
                    Next Step
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: CONTACT */}
            {step === 'contact' && (
              <motion.div key="contact" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="flex-1 flex flex-col justify-center">
                <h2 className="heading-xl">Finalize Your Plan</h2>
                <p className="text-[var(--text-muted)] mb-6">Enter your details to generate your detailed invoice estimate.</p>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <input
                    required
                    placeholder="Full Name"
                    className="input-field"
                    value={contactInfo.name}
                    onChange={e => setContactInfo({ ...contactInfo, name: e.target.value })}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address"
                    className="input-field"
                    value={contactInfo.email}
                    onChange={e => setContactInfo({ ...contactInfo, email: e.target.value })}
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Phone Number"
                    className="input-field"
                    value={contactInfo.phone}
                    onChange={e => setContactInfo({ ...contactInfo, phone: e.target.value })}
                  />

                  {/* Future Gemini Veo Integration Point */}
                  <div className="pt-2">
                    <label className="block text-xs font-medium text-[var(--text-muted)] mb-2 uppercase tracking-wide">
                      Upload Home Photo (Optional)
                    </label>
                    <div className="border border-dashed border-[var(--border-subtle)] rounded-lg p-6 text-center hover:bg-[rgba(255,255,255,0.02)] transition-colors cursor-pointer relative group">
                      <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                      <div className="flex flex-col items-center gap-2 text-[var(--text-muted)] group-hover:text-white transition-colors">
                        <UploadIcon size={24} />
                        <span className="text-sm">Click to upload image for AI analysis</span>
                      </div>
                    </div>
                  </div>

                  <button type="submit" disabled={isSubmitting} className="btn-primary w-full h-14 text-lg mt-4 flex items-center justify-center gap-2 relative overflow-hidden">
                    {isSubmitting ? (
                      <span className="animate-pulse">Sending...</span>
                    ) : (
                      <>Generate Estimate <Layers size={18} /></>
                    )}
                  </button>
                </form>
              </motion.div>
            )}

            {/* STEP 5: RESULTS (INVOICE STYLE) */}
            {step === 'results' && result && (
              <motion.div key="results" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="flex-1 overflow-y-auto pr-2 custom-scrollbar h-full">

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center">
                    <Check size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Estimated Invoice</h2>
                    <p className="text-xs text-[var(--text-muted)]">Project ID: #MOD-{Math.floor(Math.random() * 10000)}</p>
                  </div>
                </div>

                <div className="bg-[rgba(255,255,255,0.03)] border border-[var(--border-subtle)] rounded-lg overflow-hidden mb-6">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[rgba(255,255,255,0.05)] text-[var(--text-muted)]">
                      <tr>
                        <th className="p-3 font-medium">Description</th>
                        <th className="p-3 font-medium text-right">Qty</th>
                        <th className="p-3 font-medium text-right">Unit Price</th>
                        <th className="p-3 font-medium text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {result.invoiceItems.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-3 text-white">{item.description}</td>
                          <td className="p-3 text-right text-[var(--secondary-color)]">{item.quantity} {item.unit}</td>
                          <td className="p-3 text-right text-[var(--secondary-color)]">${item.unitPrice.toLocaleString()}</td>
                          <td className="p-3 text-right font-medium text-white">${item.total.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-[rgba(255,255,255,0.02)] font-bold">
                      <tr>
                        <td colSpan="3" className="p-3 text-right text-[var(--text-main)]">Subtotal</td>
                        <td className="p-3 text-right text-[var(--accent-color)]">${result.subtotal.toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-6">
                  <h4 className="flex items-center gap-2 text-blue-200 font-semibold mb-2">
                    <Info size={16} /> Analysis
                  </h4>
                  <p className="text-sm text-blue-100/80 leading-relaxed">
                    {result.copy}
                  </p>
                </div>

                <button onClick={() => window.print()} className="w-full py-3 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-glass)] border border-[var(--border-subtle)] transition-colors text-sm font-medium">
                  Download Official PDF Quote
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Right Panel: Satellite & Info */}
        {/* Only show on Step 1, 2, 3 to keep focus. On mobile this stacks below. */}
        <div className="md:col-span-5 hidden md:flex flex-col gap-4">
          {/* Satellite View Card */}
          <div className="glass-panel p-1 flex-1 min-h-[300px] relative overflow-hidden group">
            <div className="absolute inset-0 bg-black/40 z-10 pointer-events-none group-hover:bg-black/20 transition-colors" />

            {address.length > 5 ? (
              <iframe
                title="Satellite View"
                width="100%"
                height="100%"
                frameBorder="0"
                style={{ border: 0, filter: 'grayscale(30%) contrast(1.2)' }}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=k&z=20&ie=UTF8&iwloc=&output=embed`}
                allowFullScreen
              ></iframe>
            ) : (
              <div className="w-full h-full bg-[var(--bg-surface)] flex items-center justify-center flex-col text-[var(--text-muted)]">
                <MapPin size={48} className="opacity-20 mb-4" />
                <p className="text-sm">Enter address to load satellite view</p>
              </div>
            )}

            <div className="absolute bottom-4 left-4 right-4 z-20">
              <div className="bg-black/60 backdrop-blur-md p-3 rounded-lg border border-white/10">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">AI Analysis Running</h4>
                <div className="flex gap-1">
                  <span className="h-1 w-full bg-blue-500/50 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-blue-400"
                      initial={{ width: "0%" }}
                      animate={{ width: step === 'address' ? "20%" : step === 'results' ? "100%" : "60%" }}
                    />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Info Card */}
          <div className="glass-panel p-6 h-auto">
            <h3 className="font-bold text-white mb-2">Did you know?</h3>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Our AI analyzes roof pitch, sun exposure, and local zoning laws to provide 98% accurate preliminary estimates before we even step foot on your property.
            </p>
          </div>
        </div>

      </div>

      <div className="text-center mt-8 opacity-50 text-xs text-[var(--text-muted)]">
        Powered by MODRN IO • Privacy Policy • Terms of Service
      </div>
    </div>
  );
}

export default App;
