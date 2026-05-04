import React from "react";

export default function PrivacyPage() {
  return (
    <main className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Privacy Policy</h1>

      <p className="mb-4">Last updated: 2026-05-04</p>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Overview</h2>
        <p>
          We collect and process personal data to provide and improve our services. This
          includes account information when you sign up using email, Google, or Facebook
          authentication. We use Supabase to store user data and authentication.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Data we collect</h2>
        <ul className="list-disc pl-6">
          <li>Account identifiers (email, name, profile picture)</li>
          <li>Authentication provider IDs (Google/Facebook)</li>
          <li>Bookings, reviews, and profile data you provide</li>
          <li>Usage and telemetry data (for analytics and service improvement)</li>
        </ul>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">How we share data</h2>
        <p>We do not sell personal data. We may share data with service providers (e.g., Supabase) who operate under our instructions.</p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Your rights</h2>
        <p className="mb-2">You may request access, correction, or deletion of your personal data.</p>
        <p>
          To request deletion or for privacy inquiries, visit our data deletion instructions page: 
          <a href="/privacy/deletion" className="text-primary hover:underline">Data deletion instructions</a>.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Contact</h2>
        <p>If you have questions about this policy, contact us at <strong>support@your-domain.example</strong> (replace with your support email).</p>
      </section>
    </main>
  );
}
