import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getCart, getUser } from '../api';

const categories = ['Burgers', 'Pizza', 'Biryani', 'Pasta', 'Desserts', 'Drinks'];
const dishes = [
  { name:'Classic Smash Burger', tag:'BEST SELLER', price:199, rating:'4.8', image:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=85', description:'Juicy smashed patty, fresh greens and signature sauce.' },
  { name:'Margherita Pizza', tag:'CUSTOMER FAVOURITE', price:249, rating:'4.7', image:'https://images.unsplash.com/photo-1579751626657-72bc17010498?w=900&q=85', description:'A crisp base layered with tomato, mozzarella and basil.' },
  { name:'Creamy White Pasta', tag:"CHEF'S SPECIAL", price:229, rating:'4.9', image:'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900&q=85', description:'Silky cream sauce, herbs and perfectly cooked pasta.' }
];

export default function Home() {
  const navigate = useNavigate();
  const [count,setCount] = useState(0);
  const [user,setUser] = useState(null);
  useEffect(() => {
    const update = () => {
      setCount(getCart().reduce((s,x)=>s+Number(x.quantity||0),0));
      setUser(getUser());
    };
    update();
    window.addEventListener('storage',update);
    window.addEventListener('urbanbite-cart-updated',update);
    return () => {
      window.removeEventListener('storage',update);
      window.removeEventListener('urbanbite-cart-updated',update);
    };
  },[]);
  return <div className="site-shell">
    <header className="site-nav">
      <Link to="/" className="brand"><span className="brand-symbol">U</span><span><b>urbanbite<span>.</span></b><small>FOOD · MADE FRESH</small></span></Link>
      <nav><a href="#home">Home</a><Link to="/menu">Our Menu</Link><a href="#categories">Categories</a><a href="#story">Our Story</a></nav>
      <div className="nav-actions"><Link to={user?'/profile':'/login'}>{user?'My Account':'Sign in'}</Link><button className="cart-button" onClick={()=>navigate('/menu')}>Cart <b>{count}</b></button></div>
    </header>
    <main>
      <section className="hero" id="home">
        <div className="hero-copy"><div className="eyebrow"><i/> FRESHLY PREPARED, ALWAYS</div>
          <h1>Good food.<br/><em>Great mood.</em></h1>
          <p>Thoughtfully prepared, beautifully served and delivered fresh. Your everyday cravings deserve something exceptional.</p>
          <div className="hero-actions"><Link className="button button-dark" to="/menu">Explore the menu <span>↗</span></Link><a className="text-link" href="#story">Discover our story</a></div>
          <div className="hero-stats"><div><b>4.8/5</b><small>Customer rating</small></div><i/><div><b>30 min</b><small>Average delivery</small></div><i/><div><b>100%</b><small>Made fresh</small></div></div>
        </div>
        <div className="hero-photo"><img src="https://images.unsplash.com/photo-1550547660-d9450f859349?w=1400&q=90" alt="Freshly prepared gourmet burgers"/><div className="photo-note"><b>Made with intention</b><small>Fresh ingredients. Honest flavour.</small></div></div>
      </section>
      <section className="section" id="categories"><div className="section-head"><div><label>A LITTLE SOMETHING FOR EVERY CRAVING</label><h2>Explore our <em>categories.</em></h2></div><Link to="/menu" className="under-link">View full menu ↗</Link></div>
        <div className="category-grid">{categories.map((c,i)=><Link to="/menu" className="category-tile" key={c}><small>0{i+1}</small><div><b>{c}</b><span>Discover our selection</span></div><strong>↗</strong></Link>)}</div>
      </section>
      <section className="section featured"><div className="section-head"><div><label>SELECTED WITH CARE</label><h2>Popular <em>right now.</em></h2></div><Link to="/menu" className="under-link">Explore all dishes ↗</Link></div>
        <div className="dish-grid">{dishes.map(d=><article className="dish-card" key={d.name}><Link to="/menu" className="dish-photo"><img src={d.image} alt={d.name}/><span>{d.tag}</span></Link><div className="dish-info"><div className="dish-meta"><small>★ {d.rating}</small><b>₹{d.price}</b></div><h3>{d.name}</h3><p>{d.description}</p><Link to="/menu" className="under-link">Discover dish ↗</Link></div></article>)}</div>
      </section>
      <section className="story" id="story"><label>THE URBANBITE PROMISE</label><h2>Good ingredients.<br/><em>Great care.</em></h2><p>We believe a memorable meal starts long before the first bite. From carefully chosen ingredients to thoughtful preparation, every detail is there for one reason: to make your food worth slowing down for.</p><Link className="button button-gold" to="/menu">Find your favourite ↗</Link></section>
    </main>
    <footer className="footer"><div className="footer-main"><Link to="/" className="brand"><span className="brand-symbol">U</span><span><b>urbanbite<span>.</span></b><small>FOOD · MADE FRESH</small></span></Link><p>Good food. Great mood.<br/>Made fresh, just for you.</p><Link to="/menu">Explore the menu ↗</Link></div><div className="footer-bottom"><span>© 2026 UrbanBite. All rights reserved.</span><span>CRAFTED FOR EVERY CRAVING</span></div></footer>
  </div>;
}
