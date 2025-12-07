export const submitLead = async (data) => {
    // REPLACE THIS URL with your specific Go High Level Webhook URL
    // Go to GHL > Automation > Create Workflow > Trigger: Inbound Webhook
    const WEBHOOK_URL = 'https://services.leadconnectorhq.com/hooks/YOUR_WEBHOOK_ID';

    try {
        const payload = {
            ...data.contact,
            ...data.answers,
            address: data.address,
            projectType: data.projectType,
            estimatedMin: data.estimate.estimate.min,
            estimatedMax: data.estimate.estimate.max,
            invoiceItems: data.estimate.invoiceItems, // Pass full line items for GHL notes
            source: 'MODRN_COST_CALCULATOR'
        };

        // Use sendBeacon for reliability on navigation, or standard fetch
        if (navigator.sendBeacon) {
            const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
            navigator.sendBeacon(WEBHOOK_URL, blob);
        } else {
            await fetch(WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }

        return true;
    } catch (error) {
        console.error("Submission Error:", error);
        // In production, you might want to log this to Supabase/Sentry
        return false;
    }
};
