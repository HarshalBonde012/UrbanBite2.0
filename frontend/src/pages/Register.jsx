import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE } from '../api';
export default function Register(){
  const [form,setForm]=useState({fullName:'',email:'',password:'',phone:''});
  const [error,setError]=useState('');const [loading,setLoading]=useState(false);const navigate=useNavigate();
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  async function submit(e){
    e.preventDefault();setError('');setLoading(true);
    try{
      const response=await fetch(`${API_BASE}/api/users/register`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.message||'Registration failed.');
      navigate('/login',{state:{registered:true}});
    }catch(err){setError(err.message||'Backend connection failed.');}finally{setLoading(false);}
  }
  return <div className="auth-page"><Link to="/" className="brand"><span className="brand-symbol">U</span><span><b>urbanbite<span>.</span></b><small>FOOD · MADE FRESH</small></span></Link><section className="auth-card"><label>JOIN THE TABLE</label><h1>Create account.</h1><p>Good food is just a few details away.</p><form className="auth-form" onSubmit={submit}>
    <label>Full name<input name="fullName" value={form.fullName} onChange={change} required placeholder="Your full name"/></label>
    <label>Email address<input type="email" name="email" value={form.email} onChange={change} required placeholder="you@example.com"/></label>
    <label>Phone number<input type="tel" name="phone" value={form.phone} onChange={change} required pattern="[0-9]{10}" maxLength="10" placeholder="10-digit mobile number"/></label>
    <label>Password<input type="password" name="password" value={form.password} onChange={change} minLength="8" required placeholder="At least 8 characters"/></label>
    {error&&<p className="form-error">{error}</p>}<button className="button button-dark full-button" disabled={loading}>{loading?'Creating account…':'Create account'}</button>
    <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
  </form></section><Link to="/" className="auth-back">← Back to home</Link></div>;
}
