import { useState } from "react";
import PublicFooter from '../components/PublicFooter';
import PublicNavbar from '../components/PublicNavbar';


const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function validateForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Enter your name.";
  }

  if (!values.email.trim()) {
    errors.email = "Enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.subject.trim()) {
    errors.subject = "Enter a subject.";
  }

  if (!values.message.trim()) {
    errors.message = "Enter a message.";
  } else if (values.message.trim().length < 10) {
    errors.message = "Your message must be at least 10 characters.";
  }

  return errors;
}

function ContactPage() {
  const [values, setValues] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setStatus("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateForm(values);
    setErrors(nextErrors);

    const firstInvalidField = Object.keys(nextErrors)[0];
    if (firstInvalidField) {
      setStatus("Please correct the highlighted fields.");
      event.currentTarget.elements.namedItem(firstInvalidField)?.focus();
      return;
    }

    setStatus(
      "Your message has not been sent. This form is not connected to a submission service yet.",
    );
  }

  return (
    <div className="m2-public-site contact-page">
      <PublicNavbar activePage="contact" />
      <main>
        <section className="contact-hero">
          <div className="contact-hero-inner">
            <span className="contact-eyebrow">CONTACT LOCALSERVICE</span>
            <h1>How can we help?</h1>
            <p>
              Have a question about finding local help? Share a few details
              below.
            </p>
          </div>
        </section>

        <section className="contact-section">
          <div className="contact-layout">
            <div className="contact-copy">
              <span className="contact-eyebrow">GET IN TOUCH</span>
              <h2>We’re here to point you in the right direction.</h2>
              <p>
                Use this form to describe your question about ServiVerse,
                services or provider profiles.
              </p>
              <div className="contact-notice">
                <span className="contact-notice-icon" aria-hidden="true">
                  i
                </span>
                <p>
                  This form is not connected to a message service yet.
                  Submitting it will not send your message.
                </p>
              </div>
            </div>

            <form
              className="contact-form"
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby="contactFormTitle"
            >
              <h2 id="contactFormTitle">Send us a message</h2>

              <div className="contact-field">
                <label htmlFor="contactName">Name</label>
                <input
                  id="contactName"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={values.name}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "contactNameError" : undefined}
                />
                {errors.name && (
                  <span className="contact-field-error" id="contactNameError">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="contact-field">
                <label htmlFor="contactEmail">Email address</label>
                <input
                  id="contactEmail"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "contactEmailError" : undefined
                  }
                />
                {errors.email && (
                  <span className="contact-field-error" id="contactEmailError">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="contact-field">
                <label htmlFor="contactSubject">Subject</label>
                <input
                  id="contactSubject"
                  name="subject"
                  type="text"
                  value={values.subject}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={
                    errors.subject ? "contactSubjectError" : undefined
                  }
                />
                {errors.subject && (
                  <span
                    className="contact-field-error"
                    id="contactSubjectError"
                  >
                    {errors.subject}
                  </span>
                )}
              </div>

              <div className="contact-field">
                <label htmlFor="contactMessage">Message</label>
                <textarea
                  id="contactMessage"
                  name="message"
                  rows="5"
                  value={values.message}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "contactMessageError" : undefined
                  }
                />
                {errors.message && (
                  <span
                    className="contact-field-error"
                    id="contactMessageError"
                  >
                    {errors.message}
                  </span>
                )}
              </div>

              <button type="submit" className="contact-submit">
                Check message
              </button>
              <p className="contact-status" role="status" aria-live="polite">
                {status}
              </p>
            </form>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}

export default ContactPage;
