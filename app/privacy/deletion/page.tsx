import React from "react";

export default function DataDeletionPage() {
  return (
    <main className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Data Deletion Instructions</h1>

      <p className="mb-4">This page explains how users can request deletion of their account and personal data.</p>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">In-app deletion (recommended)</h2>
        <ol className="list-decimal pl-6">
          <li>Sign in to your account.</li>
          <li>Open <strong>Account &gt; Settings</strong>.</li>
          <li>Choose <strong>Delete account</strong> and follow the confirmation steps.</li>
        </ol>
        <p className="mt-2">Deleting your account will remove your profile, bookings, and reviews from our database. Some aggregated/anonymous data may be retained for analytics.</p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">If you cannot access your account</h2>
        <p>Submit a deletion request to our support team. Include the email address or provider ID used to sign in.</p>
        <p className="mt-2"><strong>Support email:</strong> support@your-domain.example (replace with your support address)</p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Facebook Data Deletion Callback / Compliance</h2>
        <p>
          Facebook requires a data deletion mechanism for apps using Facebook Login. You can comply by either:
        </p>
        <ul className="list-disc pl-6">
          <li>Providing a documented process (this page) and an email contact for deletion requests, or</li>
          <li>Implementing a server endpoint that accepts Facebook's deletion callback and performs deletion automatically. The endpoint must return the expected JSON response confirming deletion.</li>
        </ul>
        <p className="mt-2">If you want me to implement the callback endpoint, I can add an authenticated API route that deletes a user from Supabase. Note: that requires securely using your Supabase service role key (do not commit it to the repo).</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Record retention</h2>
        <p>Some records (e.g., transactional logs) may be retained for legal or operational reasons; we will limit retained data to the minimum necessary.</p>
      </section>
    </main>
  );
}
