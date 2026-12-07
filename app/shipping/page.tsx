export const metadata = {
  title: 'Shipping Policy - GARUDA',
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-transparent py-16 px-6 md:px-16">
      <div className="max-w-3xl mx-auto space-y-6 text-sm text-garud-ink/85 leading-relaxed">
        <p className="text-garud-teal text-xs tracking-mega uppercase font-semibold">Logistics</p>
        <h1 className="font-display text-5xl tracking-widest text-garud-teal font-bold">SHIPPING POLICY</h1>
        <p>All GARUDA orders are dispatched from our fulfillment studio in <strong>Vadodara, Gujarat</strong> within 24–48 business hours and delivered across all serviceable PIN codes in India.</p>
        <p><strong>Free Shipping:</strong> Orders above ₹999 qualify for complimentary standard shipping across India. Orders below ₹999 incur a flat ₹99 shipping charge.</p>
        <div className="bg-garud-cream-dark/50 border border-garud-cream-border p-5 space-y-2">
          <p className="font-bold text-garud-teal uppercase tracking-ultra text-xs">Estimated Delivery Timeline (from Vadodara)</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>0 – 150 km</strong> (Vadodara, Anand, Bharuch, Ahmedabad, Surat): 2–3 business days</li>
            <li><strong>151 – 500 km</strong> (Rest of Gujarat, Mumbai, Pune, Indore): 3–5 business days</li>
            <li><strong>501 – 1,000 km</strong> (Delhi NCR, Jaipur, Hyderabad, Nagpur): 5–7 business days</li>
            <li><strong>1,001 – 1,800 km</strong> (Bengaluru, Chennai, Kolkata, Lucknow): 7–9 business days</li>
            <li><strong>1,801+ km</strong> (North-East, J&amp;K, Kerala, Islands): 9–12 business days</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
