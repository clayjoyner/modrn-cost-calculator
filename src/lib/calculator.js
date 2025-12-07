import { PROJECT_TYPES } from './projects';
import { COMPANY_INFO } from './company';




// Mock Labor Rates by Region (simplification for prototype)
// In a real app, this would query an API or DB
// Adjusted rates based on feedback
const getLaborRate = (zipcode) => {
    // significantly reduced from previous version
    return 65; // $/hr base rate for prototype
};

// We can simulate zip extraction or just ignore for the prototype
export const calculateEstimate = (projectTypeId, answers, address) => {
    const projectConfig = PROJECT_TYPES.find(p => p.id === projectTypeId);
    if (!projectConfig) throw new Error("Invalid Project Type");

    let invoiceItems = [];
    const laborRate = getLaborRate(address);

    // Helper to add line items
    const addItem = (desc, qty, unitPrice, unit = 'qty') => {
        const total = qty * unitPrice;
        invoiceItems.push({
            description: desc,
            quantity: qty,
            unit: unit,
            unitPrice: unitPrice,
            total: total
        });
        return total;
    };

    switch (projectTypeId) {
        case 'roofing':
            const sqft = parseFloat(answers.home_sqft || 0);
            const matOption = projectConfig.questions[0].options.find(o => o.value === answers.roof_material);
            const storyOption = projectConfig.questions[1].options.find(o => o.value === answers.story_count);

            if (sqft && matOption) {
                // More conservative math
                // Footprint to Roof Area approx 1.25x for average pitch
                const pitchFactor = 1.25;
                const storyFactor = storyOption?.multiplier || 1.0;
                const roofArea = sqft * pitchFactor * storyFactor;
                const squares = Math.ceil(roofArea / 100);

                // Materials
                addItem(`${matOption.label} Shingles/Material`, squares, matOption.pricePerSqFt * 100, 'sq (100sf)');
                addItem('Underlayment & Ice Shield', squares, 45, 'roll'); // simplified unit cost
                addItem('Drip Edge, Flashing, Vents', 1, 450, 'lot');
                addItem('Waste & Disposal ', 1, 350, 'flat');

                // Labor (Reduced)
                // Approx 2.5 hours per square for tear-off and install
                const hoursPerSquare = 2.5;
                const totalHours = squares * hoursPerSquare;
                addItem('Installation Labor (Tear-off & Install)', totalHours, laborRate, 'hr');
            }
            break;

        case 'kitchen':
            const sizeOption = projectConfig.questions[0].options.find(o => o.value === answers.kitchen_size);
            const finishOption = projectConfig.questions[1].options.find(o => o.value === answers.finish_level);

            if (sizeOption && finishOption) {
                // Re-calibrated base prices
                const base = sizeOption.basePrice * 0.7; // 30% reduction from previous
                const mult = finishOption.multiplier;

                // Break it down arbitrarily for the "Invoice" look since we don't have real item data
                const materialShare = (base * mult) * 0.6;
                const laborShare = (base * mult) * 0.4;

                addItem(`Cabinetry & Hardware (${finishOption.label})`, 1, materialShare * 0.4, 'pkg');
                addItem(`Countertops & Backsplash`, 1, materialShare * 0.3, 'pkg');
                addItem(`Fixtures, Sink & Plumbing`, 1, materialShare * 0.15, 'lot');
                addItem(`Flooring & Paint`, 1, materialShare * 0.15, 'lot');

                const hours = Math.round(laborShare / laborRate);
                addItem('Trade Labor (Carpentry, Plumbing, Elec)', hours, laborRate, 'hr');
            }
            break;

        // Default fallback for other types to adhere to invoice format
        default:
            addItem('Preliminary Project Assessment', 1, 250, 'hr');
            addItem('Base Materials Estimate', 1, 1500, 'lot');
            addItem('Estimated Labor', 16, laborRate, 'hr');
    }

    // Calculate totals
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);
    // Add simplified overhead/profit line item or just bake it? 
    // User said "Estimated Price was too high", so keeping overhead low/hidden or minimal.
    // We'll show distinct Subtotal.

    return {
        invoiceItems,
        subtotal: subtotal,
        // Provide a tight range based on this calculated "invoice"
        estimate: {
            min: Math.round(subtotal * 0.95),
            max: Math.round(subtotal * 1.05),
            currency: 'USD'
        },
        details: {
            laborHours: invoiceItems.filter(i => i.unit === 'hr').reduce((s, i) => s + i.quantity, 0),
            laborRateUsed: laborRate
        }
    };
};

export const generateSalesCopy = (projectTypeId, answers, estimate) => {
    const project = PROJECT_TYPES.find(p => p.id === projectTypeId);

    // Select a random USP or combine them
    const uspHighlight = COMPANY_INFO.uniqueSellingPoints.join(" • ");

    return `
Based on our deep analysis of your property at ${answers.address}, we have engineered a custom ${project.label} plan specifically for your needs. 

Your estimated investment for a projected ${project.label} transformation ranges from $${estimate.estimate.min.toLocaleString()} to $${estimate.estimate.max.toLocaleString()}.

Why choose ${COMPANY_INFO.name}?
${uspHighlight}.

We use only premium materials like ${answers.roof_material ? answers.roof_material : 'our top-tier selections'} combined with expert local craftsmanship. We've allocated approximately ${estimate.details.laborHours} hours of dedicated labor to ensure every detail is perfect. This isn't just a renovation; it's an investment in your home's future value.
    `.trim();
};
