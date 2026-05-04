import React from "react";

export default function TermsPage() {
  return (
    <main className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Terms of Service</h1>

      <p className="mb-4">Last updated: 2026-05-04</p>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Acceptance of Terms</h2>
        <p>By using our service you agree to these Terms of Service. Please read them carefully.</p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Use of the Service</h2>
        <p>Users must comply with applicable laws and not misuse the service. You are responsible for your account and any activity performed through it.</p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">User Content</h2>
        <p>Content you submit (reviews, messages) remains yours, but you grant us a license to use it to provide the service.</p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Payments and Bookings</h2>
        <p>Booking terms, cancellations, and payment processing are subject to the policies described in the booking flow and confirmation pages.</p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Limitation of Liability</h2>
        <p>To the maximum extent permitted by law, we are not liable for indirect or consequential damages arising from your use of the service.</p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Governing Law</h2>
        <p>These terms are governed by the laws of the jurisdiction where the company operates.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Contact</h2>
        <p>For questions about these terms, contact <strong>support@your-domain.example</strong>.</p>
      </section>
    </main>
  );
}
