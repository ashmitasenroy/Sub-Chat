import { useState } from 'react';
import { useSignUpEmailPassword, useSignInEmailPassword } from '@nhost/react';
// REMOVED: `toast` is no longer needed in this file.

export default function Auth() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(true);
  const [isVerificationEmailSent, setVerificationEmailSent] = useState(false);
  
  // ADDED: State to hold and display the error message.
  const [error, setError] = useState('');

  const { signUpEmailPassword, isLoading: isSigningUp } = useSignUpEmailPassword();
  const { signInEmailPassword, isLoading: isSigningIn } = useSignInEmailPassword();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Clear previous errors on a new submission

    if (isSignUp) {
      const { error } = await signUpEmailPassword(email, password, {
        displayName: `${firstName} ${lastName}`.trim(),
        metadata: { firstName, lastName },
      });
      if (error) {
        // UPDATED: Set error state instead of using toast.
        if (error.message.includes('password-too-short')) {
          setError('Password is too short. Please use a stronger password.');
        } else {
          setError(error.message);
        }
      } else {
        setVerificationEmailSent(true);
      }
    } else {
      const { error } = await signInEmailPassword(email, password);
      if (error) {
        // UPDATED: Set specific error messages for different sign-in failures.
        if (error.message.includes('email-not-verified')) {
          setError("Please verify your email before signing in.");
        } else if (error.message.includes('invalid-email-password')) {
          setError("Invalid credentials. Please check your email and password.");
        } else {
          setError(error.message);
        }
      }
    }
  };

  if (isVerificationEmailSent) {
    return (
      <div className="auth-container">
        <div className="brand-header">
          <span className="app-logo-text">֎</span>
          <h2>SubChat</h2>
        </div>
        <h1>Verify Your Email 📧</h1>
        <p>A verification email has been sent to <strong>{email}</strong></p>
        <p>Please check your inbox <strong>(and spam folder)</strong>and click the link to complete your registration🤍</p>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="brand-header">
        <span className="app-logo-text">֎</span>
        <h2>SubChat</h2>
      </div>
      <h1>{isSignUp ? 'Create Account' : 'Sign In'}</h1>
      <form onSubmit={handleSubmit} className="auth-form">
        {isSignUp && (
          <>
            <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First Name" required />
            <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last Name" required />
          </>
        )}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
        
        {/* ADDED: Conditional rendering for the error message */}
        {error && <p className="auth-error-text">{error}</p>}
        
        <button type="submit" disabled={isSigningUp || isSigningIn} className="auth-submit-btn">
          {isSigningUp || isSigningIn ? 'Loading...' : (isSignUp ? 'Sign Up' : 'Sign In')}
        </button>
      </form>
      <button onClick={() => { setIsSignUp(!isSignUp); setError(''); }} className="auth-toggle-btn">
        {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
      </button>
    </div>
  );
}