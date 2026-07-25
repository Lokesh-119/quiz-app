import { useState } from 'react';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12 sm:py-16">
      <h1 className="text-4xl font-bold text-gray-900 mb-6">Contact Us</h1>
      <p className="text-gray-600 mb-8">Have a question or feedback? Send us a message.</p>
      {submitted ? (
        <div className="card p-8 text-center">
          <p className="text-primary-600 font-medium">Thank you! We'll get back to you soon.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input type="text" className="input-field" placeholder="Your name" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" className="input-field" placeholder="you@example.com" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea className="input-field min-h-[120px]" placeholder="Your message" required />
          </div>
          <button type="submit" className="btn-primary w-full">Send Message</button>
        </form>
      )}
      <div className="mt-8 p-4 bg-gray-50 rounded-xl">
        <p className="font-medium text-gray-900">Other ways to reach us</p>
        <p><a href="mailto:support@quizmaster.com" className="text-primary-600 hover:underline">support@quizmaster.com</a></p>
        <p><a href="tel:+919876543210" className="text-primary-600 hover:underline">+91 9876543210</a></p>
        <p className="text-gray-600">Tamil Nadu – 638052, India</p>
      </div>
    </div>
  );
}
