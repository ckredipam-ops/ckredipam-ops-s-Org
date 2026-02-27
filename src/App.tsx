import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  History, 
  ShieldCheck, 
  Users, 
  TrendingUp,
  ChevronRight,
  Plus,
  Send,
  LayoutDashboard,
  Settings,
  LogOut,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface User {
  id: number;
  email: string;
  full_name: string;
  balance_usd: number;
  kyc_status: 'pending' | 'verified' | 'rejected';
  total_volume: number;
  accountAgeDays: number;
  eligibility: {
    level1: boolean;
    level2: boolean;
    level3: boolean;
  };
}

interface Transaction {
  id: number;
  amount: number;
  currency: string;
  type: string;
  status: string;
  description: string;
  created_at: string;
}

// --- Components ---

const LandingPage = ({ onEnter }: { onEnter: () => void }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/20 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/20 blur-[120px] rounded-full" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center z-10 max-w-4xl"
      >
        <h1 className="text-6xl md:text-8xl font-display font-bold tracking-tighter mb-6">
          KREDI<span className="text-emerald-500">PAM</span>
        </h1>
        <p className="text-xl md:text-2xl text-white/60 mb-12 font-light">
          Déposez en Gourdes, dépensez en Dollars partout dans le monde.
        </p>

        {/* 3D Floating Card Effect */}
        <motion.div
          animate={{ 
            y: [0, -20, 0],
            rotateX: [0, 5, 0],
            rotateY: [0, 10, 0]
          }}
          transition={{ 
            duration: 6, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="relative w-80 h-48 mx-auto mb-16 perspective-1000"
        >
          <div className="w-full h-full glass rounded-2xl p-6 flex flex-col justify-between border-white/20 shadow-[0_20px_50px_rgba(16,185,129,0.3)]">
            <div className="flex justify-between items-start">
              <div className="w-10 h-8 bg-emerald-500/20 rounded-md flex items-center justify-center">
                <div className="w-6 h-4 bg-emerald-500/40 rounded-sm" />
              </div>
              <CreditCard className="text-white/40" size={24} />
            </div>
            <div className="space-y-1">
              <div className="text-xs text-white/40 uppercase tracking-widest">Virtual Card</div>
              <div className="text-lg font-mono tracking-widest">**** **** **** 8855</div>
            </div>
            <div className="flex justify-between items-end">
              <div className="text-sm font-medium">THOMAS GUERLIN</div>
              <div className="text-xs text-white/40">12/28</div>
            </div>
          </div>
        </motion.div>

        <button 
          onClick={onEnter}
          className="btn-primary text-lg px-12 py-4 group"
        >
          Accéder à mon compte
          <ChevronRight className="inline-all ml-2 group-hover:translate-x-1 transition-transform" />
        </button>
      </motion.div>
    </div>
  );
};

const LoanForm = ({ user, onClose, onSuccess }: { user: User, onClose: () => void, onSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    profession: '',
    monthly_income: '',
    social_link: '',
    purpose: '',
    agreed: false
  });
  const [loading, setLoading] = useState(false);

  const maxLoan = user.eligibility.level3 ? 1500 : user.eligibility.level2 ? 700 : 300;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agreed) return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/loans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, amount: maxLoan })
      });
      if (res.ok) {
        onSuccess();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="glass-card w-full max-w-lg overflow-hidden"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-display font-bold">Demande de Crédit</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white">✕</button>
        </div>

        <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
          <p className="text-sm text-emerald-400 font-medium">
            Vous êtes éligible pour un prêt de <span className="text-xl font-bold">${maxLoan} USD</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1">Profession / Source de revenu</label>
            <input 
              required
              className="input-field w-full" 
              placeholder="ex: Développeur, Commerçant..."
              value={formData.profession}
              onChange={e => setFormData({...formData, profession: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1">Revenu mensuel estimé (USD)</label>
            <input 
              required
              type="number"
              className="input-field w-full" 
              placeholder="ex: 1200"
              value={formData.monthly_income}
              onChange={e => setFormData({...formData, monthly_income: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1">Lien Profil Social (Facebook/LinkedIn)</label>
            <input 
              required
              className="input-field w-full" 
              placeholder="https://..."
              value={formData.social_link}
              onChange={e => setFormData({...formData, social_link: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1">But du prêt</label>
            <select 
              required
              className="input-field w-full appearance-none"
              value={formData.purpose}
              onChange={e => setFormData({...formData, purpose: e.target.value})}
            >
              <option value="">Sélectionner...</option>
              <option value="Commerce">Commerce</option>
              <option value="Urgence">Urgence</option>
              <option value="Études">Études</option>
              <option value="Autre">Autre</option>
            </select>
          </div>

          <div className="flex items-start gap-3 pt-2">
            <input 
              type="checkbox" 
              id="agree"
              className="mt-1 w-4 h-4 rounded border-white/10 bg-white/5 text-emerald-500 focus:ring-emerald-500"
              checked={formData.agreed}
              onChange={e => setFormData({...formData, agreed: e.target.checked})}
            />
            <label htmlFor="agree" className="text-xs text-white/60 leading-relaxed">
              Je m'engage à rembourser sous peine de poursuites. Je certifie que les informations fournies sont exactes. Signature numérique KREDIPAM.
            </label>
          </div>

          <button 
            type="submit" 
            disabled={loading || !formData.agreed}
            className="btn-primary w-full mt-4"
          >
            {loading ? "Traitement..." : "Soumettre ma demande"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showLoanForm, setShowLoanForm] = useState(false);
  const [loanSuccess, setLoanSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [uRes, tRes] = await Promise.all([
      fetch('/api/user'),
      fetch('/api/transactions')
    ]);
    if (uRes.ok) setUser(await uRes.json());
    if (tRes.ok) setTransactions(await tRes.json());
  };

  if (!user) return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;

  const isEligible = user.eligibility.level1 || user.eligibility.level2 || user.eligibility.level3;

  return (
    <div className="min-h-screen bg-[#050505] flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 p-6 hidden lg:flex flex-col">
        <div className="text-2xl font-display font-bold mb-12">
          KREDI<span className="text-emerald-500">PAM</span>
        </div>
        
        <nav className="flex-1 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-500/10 text-emerald-500 font-medium">
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all">
            <CreditCard size={20} /> Mes Cartes
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all">
            <History size={20} /> Transactions
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all">
            <Users size={20} /> Parrainage
          </button>
        </nav>

        <div className="pt-6 border-t border-white/5 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all">
            <Settings size={20} /> Paramètres
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400/60 hover:text-red-400 hover:bg-red-400/5 transition-all">
            <LogOut size={20} /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-12 overflow-y-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-display font-bold">Bonjour, {user.full_name.split(' ')[0]} 👋</h2>
            <p className="text-white/40">Bienvenue sur votre espace sécurisé.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-full text-sm">
              <ShieldCheck size={16} className={user.kyc_status === 'verified' ? 'text-emerald-500' : 'text-yellow-500'} />
              <span className="capitalize">{user.kyc_status === 'verified' ? 'Vérifié' : 'En attente KYC'}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center font-bold">
              {user.full_name[0]}
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="glass-card relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Wallet size={80} />
            </div>
            <div className="text-white/40 text-sm mb-2">Solde Total</div>
            <div className="text-4xl font-display font-bold">${user.balance_usd.toLocaleString()} <span className="text-lg text-white/40 font-normal">USD</span></div>
            <div className="mt-4 flex gap-2">
              <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm transition-all">
                <Plus size={14} /> Dépôt
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm transition-all">
                <Send size={14} /> Envoyer
              </button>
            </div>
          </div>

          <div className="glass-card">
            <div className="text-white/40 text-sm mb-2">Volume de Transactions</div>
            <div className="text-4xl font-display font-bold">${user.total_volume.toLocaleString()}</div>
            <div className="mt-4 flex items-center gap-2 text-emerald-400 text-sm">
              <TrendingUp size={14} />
              <span>+12.5% ce mois</span>
            </div>
          </div>

          <div className="glass-card border-emerald-500/30 bg-emerald-500/5">
            <div className="text-white/40 text-sm mb-2">Éligibilité Crédit</div>
            <div className="text-4xl font-display font-bold">
              {user.eligibility.level3 ? '$1,500' : user.eligibility.level2 ? '$700' : user.eligibility.level1 ? '$300' : '$0'}
            </div>
            <button 
              disabled={!isEligible}
              onClick={() => setShowLoanForm(true)}
              className="mt-4 w-full btn-primary py-2 text-sm"
            >
              Demander un Prêt
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Recent Transactions */}
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-display font-bold">Transactions Récentes</h3>
              <button className="text-emerald-500 text-sm hover:underline">Voir tout</button>
            </div>
            <div className="space-y-4">
              {transactions.length > 0 ? transactions.map(t => (
                <div key={t.id} className="glass-card flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type === 'deposit' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'}`}>
                      {t.type === 'deposit' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                    </div>
                    <div>
                      <div className="font-medium">{t.description}</div>
                      <div className="text-xs text-white/40">{new Date(t.created_at).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className={`font-bold ${t.type === 'deposit' ? 'text-emerald-500' : 'text-white'}`}>
                    {t.type === 'deposit' ? '+' : '-'}${t.amount.toFixed(2)}
                  </div>
                </div>
              )) : (
                <div className="text-center py-12 text-white/20">Aucune transaction récente</div>
              )}
            </div>
          </div>

          {/* Credit Progress */}
          <div>
            <h3 className="text-xl font-display font-bold mb-6">Objectifs Crédit</h3>
            <div className="space-y-6">
              <div className="glass-card">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/60">Ancienneté ({user.accountAgeDays}/90j)</span>
                  <span className="font-bold">{Math.min(100, Math.round((user.accountAgeDays / 90) * 100))}%</span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${Math.min(100, (user.accountAgeDays / 90) * 100)}%` }} />
                </div>
              </div>

              <div className="glass-card">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/60">Volume (${user.total_volume}/$600)</span>
                  <span className="font-bold">{Math.min(100, Math.round((user.total_volume / 600) * 100))}%</span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${Math.min(100, (user.total_volume / 600) * 100)}%` }} />
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-white/5 bg-white/2 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-500">
                  <AlertCircle size={24} />
                </div>
                <div className="text-xs text-white/40">
                  Augmentez votre volume de transactions pour débloquer le Niveau 2 ($700).
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {showLoanForm && (
          <LoanForm 
            user={user} 
            onClose={() => setShowLoanForm(false)} 
            onSuccess={() => {
              setShowLoanForm(false);
              setLoanSuccess(true);
              setTimeout(() => setLoanSuccess(false), 5000);
            }}
          />
        )}
        {loanSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 right-8 z-50 glass-card border-emerald-500/50 flex items-center gap-4 py-4 pr-8"
          >
            <CheckCircle2 className="text-emerald-500" size={24} />
            <div>
              <div className="font-bold">Demande envoyée !</div>
              <div className="text-sm text-white/60">L'administrateur examine votre dossier.</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<'landing' | 'dashboard'>('landing');

  return (
    <div className="selection:bg-emerald-500/30">
      {view === 'landing' ? (
        <LandingPage onEnter={() => setView('dashboard')} />
      ) : (
        <Dashboard />
      )}
    </div>
  );
}
