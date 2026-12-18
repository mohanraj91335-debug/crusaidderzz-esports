
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, isConfigured } from '../lib/supabase';
import { LogIn, ShieldCheck, UserPlus, KeyRound, ArrowLeft } from 'lucide-react';

type Mode = 'login' | 'signup' | 'forgot' | 'verify' | 'reset';

export default function Login() {
  const [mode, setMode] = useState<Mode>('login');
  const [playerName, setPlayerName] = useState('');
  const [ign, setIgn] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  function changeMode(next: Mode) {
    setMode(next);
    setMessage('');
    setPassword('');
    setConfirmPassword('');
    setOtp('');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;

    setBusy(true);
    setMessage('');

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            player_name: playerName,
            ign,
            phone
          },
          emailRedirectTo: window.location.origin
        }
      });

      setBusy(false);

      if (error) {
        setMessage(error.message);
      } else {
        setMessage('Signup successful! Check your email and confirm your account before login.');
        setMode('login');
      }
      return;
    }

    if (mode === 'login') {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        setMessage(error.message);
        setBusy(false);
        return;
      }

      const { data: member, error: roleError } = await supabase
        .from('guild_members')
        .select('role,status')
        .eq('user_id', data.user.id)
        .maybeSingle();

      setBusy(false);

      if (roleError || !member || member.status !== 'active') {
        await supabase.auth.signOut();
        setMessage('Your account is pending approval or inactive. Contact an admin.');
        return;
      }

      if (member.role?.toLowerCase() === 'admin') {
        nav('/admin');
      } else {
        nav('/member');
      }
      return;
    }

    if (mode === 'forgot') {
      const { error } = await supabase.auth.resetPasswordForEmail(email);

      setBusy(false);

      if (error) {
        setMessage(error.message);
      } else {
        setMode('verify');
        setMessage('Recovery code sent. Check your registered email.');
      }
      return;
    }

    if (mode === 'verify') {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: 'recovery'
      });

      setBusy(false);

      if (error) {
        setMessage(error.message);
      } else {
        setMode('reset');
        setMessage('Email verified. Set your new password.');
      }
      return;
    }

    if (mode === 'reset') {
      if (password.length < 6) {
        setMessage('Password must contain at least 6 characters.');
        setBusy(false);
        return;
      }

      if (password !== confirmPassword) {
        setMessage('Passwords do not match.');
        setBusy(false);
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });

      setBusy(false);

      if (error) {
        setMessage(error.message);
      } else {
        setMode('login');
        setMessage('Password updated successfully. You can now login.');
        setPassword('');
        setConfirmPassword('');
      }
    }
  }

  const titles: Record<Mode, string> = {
    login: 'Member Login',
    signup: 'Create Member Account',
    forgot: 'Forgot Password',
    verify: 'Verify Email Code',
    reset: 'Set New Password'
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-icon"><ShieldCheck size={30} /></div>
        <span className="eyebrow">CRUSAIDERZZ ESPORTS</span>
        <h1>{titles[mode]}</h1>

        <p>
          {mode === 'login' && 'Sign in to access your member account.'}
          {mode === 'signup' && 'Register as a new CRUSAIDERZZ member.'}
          {mode === 'forgot' && 'Enter your registered email address.'}
          {mode === 'verify' && 'Enter the recovery code sent to your email.'}
          {mode === 'reset' && 'Create a new password for your account.'}
        </p>

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <>
              <label>
                Player Name
                <input required value={playerName}
                  onChange={e => setPlayerName(e.target.value)}
                  placeholder="Your name" />
              </label>

              <label>
                In-game Name (IGN)
                <input required value={ign}
                  onChange={e => setIgn(e.target.value)}
                  placeholder="Your Free Fire name" />
              </label>

              <label>
                Mobile Number
                <input required type="tel" value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="Your mobile number" />
              </label>
            </>
          )}

          {(mode === 'login' || mode === 'signup' || mode === 'forgot' || mode === 'verify') && (
            <label>
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={mode === 'verify'}
              />
            </label>
          )}

          {mode === 'login' && (
            <label>
              Password
              <input type="password" required value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Your password" />
            </label>
          )}

          {mode === 'signup' && (
            <>
              <label>
                Password
                <input type="password" required minLength={6} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Create password" />
              </label>

              <label>
                Confirm Password
                <input type="password" required value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password" />
              </label>
            </>
          )}

          {mode === 'verify' && (
            <label>
              Recovery Code
              <input required inputMode="numeric" value={otp}
                onChange={e => setOtp(e.target.value)}
                placeholder="Enter email code" />
            </label>
          )}

          {mode === 'reset' && (
            <>
              <label>
                New Password
                <input type="password" required minLength={6} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="New password" />
              </label>

              <label>
                Confirm New Password
                <input type="password" required value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password" />
              </label>
            </>
          )}

          <button className="btn-primary wide" disabled={!isConfigured || busy}>
            {mode === 'signup' ? <UserPlus size={16} /> :
              mode === 'login' ? <LogIn size={16} /> :
              <KeyRound size={16} />}
            {busy ? 'Please wait...' :
              mode === 'signup' ? 'Create Account' :
              mode === 'login' ? 'Secure Login' :
              mode === 'forgot' ? 'Send Recovery Code' :
              mode === 'verify' ? 'Verify Code' : 'Update Password'}
          </button>
        </form>

        {message && <div className="error-note">{message}</div>}

        <div style={{ marginTop: 18, display: 'grid', gap: 12 }}>
          {mode === 'login' && (
            <>
              <button type="button" className="icon-button"
                onClick={() => changeMode('signup')}>
                <UserPlus size={16} /> Sign Up
              </button>
              <button type="button" className="icon-button"
                onClick={() => changeMode('forgot')}>
                Forgot Password?
              </button>
            </>
          )}

          {mode !== 'login' && (
            <button type="button" className="icon-button"
              onClick={() => changeMode('login')}>
              <ArrowLeft size={16} /> Back to Login
            </button>
          )}
        </div>

        {!isConfigured && (
          <div className="error-note">Supabase setup is required.</div>
        )}

        <small>
          New member accounts require admin approval before accessing the dashboard.
        </small>
      </div>
    </div>
  );
}
