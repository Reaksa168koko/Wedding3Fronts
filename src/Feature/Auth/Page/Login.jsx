import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../AuthSlice';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const res = await dispatch(login({ email, password })).unwrap();
    console.log(res);

    if (res.success === true) {
      console.log("Going to OTP page");
      navigate('/verifyOtp', { state: { email, fromLogin: true } });
    } else {
      console.log("Going to dashboard");
      navigate('/dashboard');
    }
  } catch (err) {
    console.error('Login failed:', err);
  }
};

  return (
    <div style={{ maxWidth: '400px', margin: 'auto' }}>
      <h2>Login</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p>do you have acount? <Link to={"/register"}>register</Link></p>
    </div>
  );
};

export default Login;