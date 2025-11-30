import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sparkles,
  Moon,
  Sun,
  Music,
  Video,
  Image as ImageIcon,
  Send,
  Heart,
  Calendar as CalendarIcon,
  Plus,
  ArrowLeft,
  MoreHorizontal,
  Check,
  User,
  MessageCircle,
  Share2,
  Flame,
  Droplets,
  Wind,
  Mountain,
  X,
  LogOut,
  Lock,
  Home,
  Grid,
  Camera,
  EyeOff,
  Eye,
  Zap,
  AlertTriangle,
  Infinity,
  Clock,
  ShieldCheck,
  Trophy,
  Gift,
  TrendingUp,
  Activity,
  Star,
  Frown,
  Smile,
  Cake,
  Ban,
  CheckCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Archive,
  Users,
  Copy,
  Wifi,
  WifiOff,
  Bell,
} from 'lucide-react';

// --- FIREBASE IMPORTS ---
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  onSnapshot,
  updateDoc,
  arrayUnion,
  arrayRemove,
  getDoc,
} from 'firebase/firestore';

// --- CONFIGURACIÓN FIREBASE ---
let firebaseConfig = {
  apiKey: 'AIzaSyBObZ-RdiU9nAHiLS6ekNYK9kOBw0gYDvo',
  authDomain: 'orbit-app-c5316.firebaseapp.com',
  projectId: 'orbit-app-c5316',
  storageBucket: 'orbit-app-c5316.firebasestorage.app',
  messagingSenderId: '724790048524',
  appId: '1:724790048524:web:56da7fdcb59c68a526bb29',
};

try {
  if (typeof __firebase_config !== 'undefined') {
    firebaseConfig = JSON.parse(__firebase_config);
  }
} catch (e) {}

const app = initializeApp(
  Object.keys(firebaseConfig).length > 0
    ? firebaseConfig
    : { apiKey: 'demo', projectId: 'demo' }
);
const auth = getAuth(app);
const db = getFirestore(app);
let rawAppId = 'default-orbit-app';
try {
  if (typeof __app_id !== 'undefined') rawAppId = __app_id;
} catch (e) {}
const appId = rawAppId.replace(/[\/.]/g, '_');

// --- HELPERS ---
const getCollectionRef = (colName) =>
  collection(db, 'artifacts', appId, 'public', 'data', colName);
const getDocRef = (colName, docId) =>
  doc(db, 'artifacts', appId, 'public', 'data', colName, docId);

// --- NOTIFICACIONES ---
const sendNotification = (title, body) => {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: 'https://cdn-icons-png.flaticon.com/512/3602/3602145.png',
    });
  }
};

// --- CONSTANTES ---
const ZODIAC_DATA = {
  Aries: { symbol: '♈', element: 'Fuego', date: '21 Mar - 19 Abr' },
  Tauro: { symbol: '♉', element: 'Tierra', date: '20 Abr - 20 May' },
  Géminis: { symbol: '♊', element: 'Aire', date: '21 May - 20 Jun' },
  Cáncer: { symbol: '♋', element: 'Agua', date: '21 Jun - 22 Jul' },
  Leo: { symbol: '♌', element: 'Fuego', date: '23 Jul - 22 Ago' },
  Virgo: { symbol: '♍', element: 'Tierra', date: '23 Ago - 22 Sep' },
  Libra: { symbol: '♎', element: 'Aire', date: '23 Sep - 22 Oct' },
  Escorpio: { symbol: '♏', element: 'Agua', date: '23 Oct - 21 Nov' },
  Sagitario: { symbol: '♐', element: 'Fuego', date: '22 Nov - 21 Dic' },
  Capricornio: { symbol: '♑', element: 'Tierra', date: '22 Dic - 19 Ene' },
  Acuario: { symbol: '♒', element: 'Aire', date: '20 Ene - 18 Feb' },
  Piscis: { symbol: '♓', element: 'Agua', date: '19 Feb - 20 Mar' },
};

const COSMIC_ALERTS = [
  {
    id: 1,
    type: 'warning',
    title: 'Mercurio Retrógrado',
    desc: 'Fallos de comunicación. Paciencia.',
    icon: AlertTriangle,
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
  },
  {
    id: 2,
    type: 'portal',
    title: 'Portal 11:11',
    desc: 'Manifiesta tus intenciones ahora.',
    icon: Sparkles,
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
  },
];

// --- COMPONENTES AUXILIARES ---
const NavButton = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-colors ${
      isActive ? 'text-indigo-400' : 'text-slate-600 hover:text-slate-400'
    }`}
  >
    {icon}
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

const SafeIcon = ({ icon: Icon, size, className }) => {
  if (!Icon) return null;
  return <Icon size={size} className={className} />;
};

// --- APP PRINCIPAL ---
export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [group, setGroup] = useState(null);

  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);

  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(true);

  // Refs para notificaciones
  const prevPostsLen = useRef(0);
  const prevStoriesLen = useRef(0);
  const isFirstLoad = useRef(true);

  // 1. AUTH
  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        try {
          await signInWithCustomToken(auth, __initial_auth_token);
        } catch (e) {
          await signInAnonymously(auth);
        }
      } else {
        try {
          await signInAnonymously(auth);
        } catch (e) {
          setLoading(false);
        }
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) setLoading(false);
    });

    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission();
    }

    return () => unsubscribe();
  }, []);

  // 2. PERFIL
  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(
      getDocRef('orbit_users', user.uid),
      async (docSnap) => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          setProfile({ id: docSnap.id, ...d });
          if (d.groupId) {
            try {
              // Escuchar cambios del grupo (para la hora del BeReal)
              onSnapshot(getDocRef('orbit_groups', d.groupId), (gSnap) => {
                if (gSnap.exists()) setGroup({ id: gSnap.id, ...gSnap.data() });
              });
            } catch (e) {}
          }
        } else {
          setProfile(null);
        }
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsub();
  }, [user]);

  // 3. DATOS GRUPO Y NOTIFICACIONES
  useEffect(() => {
    if (!user || !profile?.groupId) {
      setUsers([]);
      setPlans([]);
      setPosts([]);
      setStories([]);
      return;
    }
    const gid = profile.groupId;

    const safeSub = (col, setter, sorter, onUpdate) =>
      onSnapshot(
        getCollectionRef(col),
        (s) => {
          const list = s.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .filter((i) => i.groupId === gid);
          if (sorter) list.sort(sorter);
          setter(list);
          if (onUpdate) onUpdate(list);
        },
        (e) => console.log(`Sync ${col}:`, e.code)
      );

    const u1 = safeSub('orbit_users', setUsers);
    const u2 = safeSub('orbit_plans', setPlans);

    // Posts
    const u3 = safeSub(
      'orbit_posts',
      setPosts,
      (a, b) => b.createdAt - a.createdAt,
      (newList) => {
        if (!isFirstLoad.current && newList.length > prevPostsLen.current) {
          const latest = newList[0];
          if (latest.userId !== user.uid) {
            sendNotification(
              'Nuevo Post en Orbit ✨',
              'Alguien ha subido algo al feed. ¡Entra a cotillear!'
            );
          }
        }
        prevPostsLen.current = newList.length;
      }
    );

    // Stories
    const u4 = safeSub(
      'orbit_stories',
      setStories,
      (a, b) => b.timestamp - a.timestamp,
      (newList) => {
        if (!isFirstLoad.current && newList.length > prevStoriesLen.current) {
          const latest = newList[0];
          if (latest.userId !== user.uid) {
            const title =
              latest.type === 'que_haces'
                ? '¡¡QUÉ HACES!! 📸'
                : 'Nueva Historia 🟣';
            const body =
              latest.type === 'que_haces'
                ? 'Alguien ha subido su foto. ¡Corre!'
                : 'Hay una nueva historia en el círculo.';
            sendNotification(title, body);
          }
        }
        prevStoriesLen.current = newList.length;
      }
    );

    setTimeout(() => {
      isFirstLoad.current = false;
    }, 2000);

    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [user, profile?.groupId]);

  // ACTIONS
  const checkAuth = () => {
    if (!user) {
      alert('⚠️ ERROR DE CONEXIÓN ⚠️\n\nNo estás conectado.');
      return false;
    }
    return true;
  };

  const handleCreateGroup = async (gName, uName, uBday) => {
    if (!checkAuth()) return;
    const code = `ORBIT-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      await setDoc(getDocRef('orbit_groups', code), {
        name: gName,
        code,
        createdBy: user.uid,
        createdAt: Date.now(),
      });
      await setDoc(getDocRef('orbit_users', user.uid), {
        name: uName,
        birthday: uBday,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${
          uName + Date.now()
        }&backgroundColor=b6e3f4`,
        groupId: code,
        weeklyStreak: 0,
        createdAt: Date.now(),
      });
    } catch (e) {
      alert('Error al crear grupo: ' + e.message);
    }
  };

  const handleJoinGroup = async (code, uName, uBday) => {
    if (!checkAuth()) return;
    try {
      const gRef = await getDoc(getDocRef('orbit_groups', code));
      if (!gRef.exists()) throw new Error('Código inválido');
      await setDoc(getDocRef('orbit_users', user.uid), {
        name: uName,
        birthday: uBday,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${
          uName + Date.now()
        }&backgroundColor=ffdfbf`,
        groupId: code,
        weeklyStreak: 0,
        createdAt: Date.now(),
      });
    } catch (e) {
      alert('Error al unirse: ' + e.message);
    }
  };

  const handleUpdateProfile = async (d) => {
    if (checkAuth()) await updateDoc(getDocRef('orbit_users', user.uid), d);
  };
  const handleCreatePlan = async (t, d) => {
    if (checkAuth())
      await addDoc(getCollectionRef('orbit_plans'), {
        title: t,
        date: d,
        time: 'Todo el día',
        votes: [user.uid],
        status: 'pending',
        creatorId: user.uid,
        groupId: profile.groupId,
        createdAt: Date.now(),
      });
  };
  const handleToggleVotePlan = async (p) => {
    if (checkAuth()) {
      const r = getDocRef('orbit_plans', p.id);
      await updateDoc(r, {
        votes: p.votes.includes(user.uid)
          ? arrayRemove(user.uid)
          : arrayUnion(user.uid),
      });
    }
  };
  const handleChangePlanStatus = async (pid, s) => {
    if (checkAuth())
      await updateDoc(getDocRef('orbit_plans', pid), { status: s });
  };
  const handleCreatePost = async (c, t, g) => {
    if (checkAuth())
      await addDoc(getCollectionRef('orbit_posts'), {
        userId: user.uid,
        content: c,
        type: t,
        tag: g,
        caption: t === 'text' ? c : 'Mirad esto ✨',
        likes: [],
        groupId: profile.groupId,
        createdAt: Date.now(),
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
  };
  const handleToggleLikePost = async (p) => {
    if (checkAuth()) {
      const r = getDocRef('orbit_posts', p.id);
      await updateDoc(r, {
        likes: p.likes.includes(user.uid)
          ? arrayRemove(user.uid)
          : arrayUnion(user.uid),
      });
    }
  };

  const handleAddStory = async (img, t = 'manual') => {
    if (checkAuth()) {
      await addDoc(getCollectionRef('orbit_stories'), {
        userId: user.uid,
        img,
        timestamp: Date.now(),
        type: t,
        groupId: profile.groupId,
      });
      if (t === 'que_haces')
        await updateDoc(getDocRef('orbit_users', user.uid), {
          weeklyStreak: (profile.weeklyStreak || 0) + 1,
        });
    }
  };

  const updateGroupTrigger = async (groupId, time) => {
    if (checkAuth())
      await updateDoc(getDocRef('orbit_groups', groupId), {
        triggerDate: new Date().toDateString(),
        triggerTime: time,
      });
  };

  // RENDER
  if (loading)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <Loader2 className="animate-spin text-indigo-500" size={48} />
      </div>
    );

  if (!profile)
    return (
      <WelcomeFlow
        onCreateGroup={handleCreateGroup}
        onJoinGroup={handleJoinGroup}
        isConnected={!!user}
      />
    );

  const renderContent = () => {
    switch (activeTab) {
      case 'horoscope':
        return <HoroscopeView />;
      case 'plans':
        return (
          <PlansView
            plans={plans}
            users={users}
            currentUser={user}
            onCreatePlan={handleCreatePlan}
            onToggleVote={handleToggleVotePlan}
            onChangeStatus={handleChangePlanStatus}
          />
        );
      case 'social':
        return (
          <SocialView
            posts={posts}
            users={users}
            currentUser={user}
            profile={profile}
            onCreatePost={handleCreatePost}
            onToggleLike={handleToggleLikePost}
          />
        );
      case 'profile':
        return (
          <ProfileView
            profile={profile}
            stories={stories}
            onUpdateProfile={handleUpdateProfile}
            goBack={() => setActiveTab('home')}
            group={group}
          />
        );
      default:
        return (
          <DashboardView
            currentUser={user}
            profile={profile}
            users={users}
            plans={plans}
            stories={stories}
            setActiveTab={setActiveTab}
            onAddStory={handleAddStory}
            group={group}
            onUpdateTrigger={updateGroupTrigger}
          />
        );
    }
  };

  return (
    <div className="min-h-screen font-sans text-white bg-black p-4 flex items-center justify-center relative selection:bg-indigo-500/30">
      <div className="fixed inset-0 bg-slate-950 -z-10">
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-900/20 to-transparent opacity-50"></div>
      </div>
      <div className="w-full max-w-md bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-800/50 min-h-[800px] relative flex flex-col">
        <div className="h-14 flex items-center justify-between px-6 border-b border-white/5 bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
          <div className="flex flex-col">
            <span className="font-black text-sm tracking-widest flex items-center gap-2 uppercase text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              <Infinity size={18} className="text-indigo-400" />{' '}
              {group?.name || 'ORBIT'}
            </span>
            <span
              className={`text-[9px] flex items-center gap-1 font-medium ${
                user ? 'text-emerald-500' : 'text-red-500'
              }`}
            >
              {user ? (
                <>
                  <Lock size={8} /> Privado
                </>
              ) : (
                <>
                  <WifiOff size={8} /> Sin Conexión
                </>
              )}
            </span>
          </div>
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => setActiveTab('profile')}
          >
            <span className="text-xs text-slate-400 font-medium">
              {profile.name}
            </span>
            <img
              src={profile.avatar}
              className="w-7 h-7 rounded-full border border-slate-700 p-0.5"
              alt="me"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar pb-24 bg-slate-950">
          {renderContent()}
        </div>
        <div className="absolute bottom-0 w-full bg-slate-900/95 backdrop-blur-xl border-t border-white/10 px-6 py-4 flex justify-between items-center z-30 pb-8">
          <NavButton
            icon={<Home size={24} />}
            label="Inicio"
            isActive={activeTab === 'home'}
            onClick={() => setActiveTab('home')}
          />
          <NavButton
            icon={<Moon size={24} />}
            label="Astro"
            isActive={activeTab === 'horoscope'}
            onClick={() => setActiveTab('horoscope')}
          />
          <div
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center -mt-8 shadow-lg shadow-indigo-600/40 border-[6px] border-slate-950 cursor-pointer hover:scale-105 transition-transform group"
            onClick={() => setActiveTab('social')}
          >
            <Plus
              size={28}
              className="text-white group-hover:rotate-90 transition-transform"
            />
          </div>
          <NavButton
            icon={<Grid size={24} />}
            label="Feed"
            isActive={activeTab === 'social'}
            onClick={() => setActiveTab('social')}
          />
          <NavButton
            icon={<CalendarIcon size={24} />}
            label="Planes"
            isActive={activeTab === 'plans'}
            onClick={() => setActiveTab('plans')}
          />
        </div>
      </div>
    </div>
  );
}

// --- VIEWS ---

function WelcomeFlow({ onCreateGroup, onJoinGroup, isConnected }) {
  const [mode, setMode] = useState('welcome');
  const [groupName, setGroupName] = useState('');
  const [groupCode, setGroupCode] = useState('');
  const [name, setName] = useState('');
  const [day, setDay] = useState('01');
  const [month, setMonth] = useState('01');
  const [error, setError] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    onCreateGroup(groupName, name, `${month}-${day}`);
  };
  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await onJoinGroup(groupCode, name, `${month}-${day}`);
    } catch (e) {
      setError('Error al unirse o código inválido');
    }
  };

  if (mode === 'welcome')
    return (
      <div className="flex flex-col items-center justify-center h-screen p-6 text-center bg-slate-950 text-white">
        <div className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center mb-8 animate-pulse-slow">
          <Infinity size={48} />
        </div>
        <h1 className="text-5xl font-black mb-2">ORBIT</h1>
        <p className="text-slate-400 mb-4">Tu círculo privado.</p>
        <div
          className={`mb-8 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 ${
            isConnected
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}
        >
          {isConnected ? (
            <>
              <Wifi size={14} /> Conectado
            </>
          ) : (
            <>
              <WifiOff size={14} /> Sin Conexión
            </>
          )}
        </div>
        <button
          onClick={() => setMode('create')}
          className="w-full bg-white text-black py-4 rounded-2xl font-bold mb-4 hover:scale-[1.02] transition-transform"
        >
          Crear Comunidad
        </button>
        <button
          onClick={() => setMode('join')}
          className="w-full bg-slate-800 text-white py-4 rounded-2xl font-bold border border-slate-700"
        >
          Tengo un Código
        </button>
      </div>
    );

  const isCreate = mode === 'create' || mode === 'profile_create';
  const isProfileStep = mode.includes('profile');

  return (
    <div className="flex flex-col items-center justify-center h-screen p-6 relative bg-slate-950 text-white">
      <button
        onClick={() => setMode('welcome')}
        className="absolute top-6 left-6"
      >
        <ArrowLeft />
      </button>
      <div className="w-full max-w-sm">
        {!isProfileStep ? (
          <>
            <h2 className="text-2xl font-bold mb-2">
              {isCreate ? 'Nueva Comunidad' : 'Unirse'}
            </h2>
            <p className="text-slate-400 mb-8 text-sm">
              {isCreate
                ? 'Ponle nombre a vuestro grupo'
                : 'Introduce el código'}
            </p>
            <input
              value={isCreate ? groupName : groupCode}
              onChange={(e) =>
                isCreate
                  ? setGroupName(e.target.value)
                  : setGroupCode(e.target.value)
              }
              placeholder={isCreate ? 'Nombre del Grupo' : 'Código'}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-4 mb-4 outline-none text-white"
              autoFocus
            />
            <button
              disabled={!(isCreate ? groupName : groupCode)}
              onClick={() =>
                setMode(isCreate ? 'profile_create' : 'profile_join')
              }
              className="w-full bg-indigo-600 py-4 rounded-xl font-bold disabled:opacity-50"
            >
              Siguiente
            </button>
          </>
        ) : (
          <form onSubmit={isCreate ? handleCreate : handleJoin}>
            <h2 className="text-2xl font-bold mb-2">¿Quién eres?</h2>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu Nombre"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-4 mb-4 outline-none text-white"
              required
            />
            <div className="flex gap-2 justify-center mb-4">
              <select
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="bg-slate-900 p-2 rounded border border-slate-800 text-white"
              >
                {[...Array(31)].map((_, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>
                    {i + 1}
                  </option>
                ))}
              </select>
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="bg-slate-900 p-2 rounded border border-slate-800 text-white"
              >
                {[
                  'Ene',
                  'Feb',
                  'Mar',
                  'Abr',
                  'May',
                  'Jun',
                  'Jul',
                  'Ago',
                  'Sep',
                  'Oct',
                  'Nov',
                  'Dic',
                ].map((m, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            <button
              type="submit"
              disabled={!name}
              className="w-full bg-emerald-500 py-4 rounded-xl font-bold disabled:opacity-50"
            >
              {isCreate ? '🚀 Despegar' : '🔐 Entrar'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function DashboardView({
  currentUser,
  profile,
  users,
  plans,
  stories,
  setActiveTab,
  onAddStory,
  group,
  onUpdateTrigger,
}) {
  const [viewingStory, setViewingStory] = useState(null);
  const [showRanking, setShowRanking] = useState(false);
  const [queHacesActive, setQueHacesActive] = useState(false);
  const notifiedRef = useRef(false);

  // --- LÓGICA "QUÉ HACES" AUTOMÁTICA ---
  useEffect(() => {
    if (!group) return;

    const checkTrigger = () => {
      const now = new Date();
      const todayStr = now.toDateString();

      // 1. Si no hay fecha o es antigua, generamos nueva hora para hoy (El primer usuario que entre lo hace)
      if (group.triggerDate !== todayStr) {
        // Generar hora aleatoria entre las 8:00 y las 23:59
        const startHour = 8;
        const start = new Date(now);
        start.setHours(startHour, 0, 0, 0);
        const end = new Date(now);
        end.setHours(23, 59, 59, 999);

        // Si ya son más de las 23:59, mala suerte, se genera para mañana (caso borde)
        // Si son las 10:00, generamos entre 10:00 y 23:59 para que no salga "ya pasada"
        let minTime = start.getTime();
        if (now.getTime() > minTime) minTime = now.getTime();

        const randomTime = Math.floor(
          minTime + Math.random() * (end.getTime() - minTime)
        );

        // Guardar en DB (solo uno lo hará gracias a Firestore transactions implícitas o suerte del más rápido)
        onUpdateTrigger(group.code, randomTime);
      }
      // 2. Si ya tenemos hora para hoy, comprobamos si ya pasó
      else if (group.triggerTime) {
        if (now.getTime() >= group.triggerTime) {
          setQueHacesActive(true);
          // Enviar notificación SOLO una vez
          if (!notifiedRef.current) {
            sendNotification(
              '📸 ¡¡QUÉ HACES!!',
              'Es la hora. Tienes 2 minutos para subir tu foto.'
            );
            notifiedRef.current = true;
          }
        } else {
          setQueHacesActive(false);
          notifiedRef.current = false;
        }
      }
    };

    const interval = setInterval(checkTrigger, 10000); // Comprobar cada 10s
    checkTrigger(); // Comprobar al montar

    return () => clearInterval(interval);
  }, [group, onUpdateTrigger]);

  const groupedStories = useMemo(
    () =>
      stories.reduce((acc, s) => {
        (acc[s.userId] = acc[s.userId] || []).push(s);
        return acc;
      }, {}),
    [stories]
  );

  // Buscamos si hay un "que_haces" válido de HOY (menos de 24h y posterior a la alerta)
  const myQueHaces = stories.find(
    (s) =>
      s.userId === currentUser.uid &&
      s.type === 'que_haces' &&
      Date.now() - s.timestamp < 86400000
  );
  const userHasPostedQueHaces = !!myQueHaces;
  const nextPlan = plans
    .filter((p) => p.status !== 'cancelled')
    .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

  const handlePostStory = () =>
    onAddStory(`https://picsum.photos/seed/${Date.now()}/400/600`, 'manual');
  const handlePostQueHaces = () => {
    onAddStory(
      `https://picsum.photos/seed/qh_${Date.now()}/400/600`,
      'que_haces'
    );
  };

  return (
    <div className="space-y-6 pt-4 px-6 animate-fade-in">
      {/* STORIES */}
      <div>
        <div className="flex justify-between mb-3">
          <h2 className="font-bold text-lg">Círculo</h2>
        </div>
        <div className="flex gap-5 overflow-x-auto pb-2 no-scrollbar">
          <div
            onClick={handlePostStory}
            className="flex flex-col items-center gap-2 min-w-[64px] cursor-pointer"
          >
            <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-600 flex items-center justify-center">
              <Plus size={24} className="text-slate-400" />
            </div>
            <span className="text-[11px] text-slate-400">Tu historia</span>
          </div>
          {Object.keys(groupedStories).map((uid) => {
            const u = users.find((user) => user.id === uid);
            if (!u) return null;
            return (
              <div
                key={uid}
                onClick={() => setViewingStory(uid)}
                className="flex flex-col items-center gap-2 min-w-[64px] cursor-pointer"
              >
                <div className="relative w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-indigo-500">
                  <img
                    src={u.avatar}
                    className="w-full h-full rounded-full border-2 border-slate-950 object-cover"
                  />
                </div>
                <span className="text-[11px] text-slate-300">
                  {u.id === currentUser.uid ? 'Tú' : u.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* QUE HACES (AUTOMÁTICO) */}
      <div
        className={`border rounded-[2rem] p-1 relative overflow-hidden h-56 flex flex-col transition-all duration-500 ${
          queHacesActive && !userHasPostedQueHaces
            ? 'bg-slate-900 border-yellow-500/50 shadow-[0_0_30px_rgba(234,179,8,0.2)]'
            : 'bg-slate-900 border-slate-800'
        }`}
      >
        {queHacesActive && !userHasPostedQueHaces && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 text-center bg-slate-900/95">
            <Camera size={32} className="text-yellow-500 mb-3 animate-bounce" />
            <h3 className="font-black text-2xl mb-1">¡¡QUÉ HACES!!</h3>
            <p className="text-xs text-slate-400 mb-4">
              Es la hora. Muestra tu realidad.
            </p>
            <button
              onClick={handlePostQueHaces}
              className="bg-white text-black font-black py-3 px-6 rounded-xl mt-4 text-sm hover:scale-105 transition-transform"
            >
              SUBIR AHORA
            </button>
          </div>
        )}
        {!queHacesActive && !userHasPostedQueHaces && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center opacity-60">
            <EyeOff size={24} className="mb-2 text-slate-500" />
            <p className="text-xs text-slate-500">Todo tranquilo...</p>
          </div>
        )}
        {userHasPostedQueHaces && (
          <div className="relative w-full h-full bg-black rounded-2xl overflow-hidden">
            <img
              src={myQueHaces.img}
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/40 px-3 py-1 rounded-full">
              <img src={profile.avatar} className="w-6 h-6 rounded-full" />
              <span className="text-xs font-bold">Tú</span>
            </div>
          </div>
        )}
      </div>

      {/* ALERTAS */}
      <div>
        <h3 className="font-bold text-sm mb-2 flex items-center gap-2 text-slate-400 uppercase tracking-wider">
          <Sparkles size={12} /> Alertas
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {COSMIC_ALERTS.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-[2rem] border border-white/5 ${alert.bg}`}
            >
              <SafeIcon icon={alert.icon} size={20} className={alert.color} />
              <h4 className={`font-bold text-sm mt-2 ${alert.color}`}>
                {alert.title}
              </h4>
              <p className="text-[10px] text-slate-200">{alert.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* WIDGETS */}
      <div className="grid grid-cols-2 gap-4 pb-20">
        <div
          onClick={() => setActiveTab('plans')}
          className="bg-slate-900 border border-slate-800 rounded-[2rem] p-5 cursor-pointer relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-2xl"></div>
          <CalendarIcon size={20} className="text-emerald-400 mb-2" />
          {nextPlan ? (
            <div>
              <h4 className="font-bold text-sm leading-tight">
                {nextPlan.title}
              </h4>
              <p className="text-[10px] text-slate-400">{nextPlan.date}</p>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Sin planes</p>
          )}
        </div>
        <div
          onClick={() => setShowRanking(true)}
          className="bg-slate-900 border border-slate-800 rounded-[2rem] p-5 cursor-pointer relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-500/10 rounded-full blur-2xl"></div>
          <Trophy size={20} className="text-yellow-400 mb-2" />
          <h4 className="font-bold text-sm">Ranking</h4>
          <p className="text-[10px] text-slate-400">Ver podio</p>
        </div>
      </div>

      {showRanking && (
        <RankingModal users={users} onClose={() => setShowRanking(false)} />
      )}
      {viewingStory && (
        <StoryViewer
          userId={viewingStory}
          stories={groupedStories[viewingStory]}
          users={users}
          onClose={() => setViewingStory(null)}
        />
      )}
    </div>
  );
}

function HoroscopeView() {
  const [sign, setSign] = useState(null);
  const [loading, setLoading] = useState(false);

  const readSign = (s) => {
    setLoading(true);
    setSign(s);
    setTimeout(() => setLoading(false), 600);
  };

  return (
    <div className="p-6 pb-32 animate-fade-in">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        Astro Daily <Moon size={20} className="text-indigo-400" />
      </h2>
      {!sign ? (
        <div className="grid grid-cols-3 gap-3">
          {Object.entries(ZODIAC_DATA).map(([k, v]) => (
            <button
              key={k}
              onClick={() => readSign(k)}
              className="aspect-square bg-slate-900 border border-slate-800 rounded-2xl flex flex-col items-center justify-center hover:bg-slate-800 transition-all"
            >
              <span className="text-3xl mb-2">{v.symbol}</span>
              <span className="text-[10px] uppercase font-bold text-slate-500">
                {k}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem]">
          <button
            onClick={() => setSign(null)}
            className="text-xs text-slate-400 mb-4 flex items-center gap-1"
          >
            <Grid size={12} /> Volver
          </button>
          {loading ? (
            <div className="py-10 text-center">
              <Sparkles className="animate-spin mx-auto text-indigo-500 mb-2" />
              Leyendo...
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4 mb-6">
                <div className="text-4xl">{ZODIAC_DATA[sign].symbol}</div>
                <div>
                  <h3 className="text-2xl font-bold">{sign}</h3>
                  <p className="text-indigo-400 text-xs">
                    {ZODIAC_DATA[sign].date}
                  </p>
                </div>
              </div>
              <p className="text-indigo-200 text-sm leading-relaxed mb-6">
                "Hoy la energía de {ZODIAC_DATA[sign].element} te impulsa a
                tomar acción. No lo dudes."
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">
                    Amor
                  </p>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full">
                    <div className="h-full bg-rose-500 w-3/4 rounded-full"></div>
                  </div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">
                    Suerte
                  </p>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full">
                    <div className="h-full bg-emerald-500 w-1/2 rounded-full"></div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function PlansView({
  plans,
  users,
  currentUser,
  onCreatePlan,
  onToggleVote,
  onChangeStatus,
}) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');

  // Calendario
  const today = new Date();
  const [displayDate, setDisplayDate] = useState(today);

  const currentYear = displayDate.getFullYear();
  const currentMonth = displayDate.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startDay = new Date(currentYear, currentMonth, 1).getDay();

  const prevMonth = () =>
    setDisplayDate(new Date(currentYear, currentMonth - 1, 1));
  const nextMonth = () =>
    setDisplayDate(new Date(currentYear, currentMonth + 1, 1));

  // Generar días del calendario
  const calendarDays = Array(startDay)
    .fill(null)
    .concat([...Array(daysInMonth).keys()].map((i) => i + 1));

  const add = (e) => {
    e.preventDefault();
    if (title && date) {
      onCreatePlan(title, date);
      setTitle('');
      setDate('');
    }
  };

  return (
    <div className="p-6 pb-32 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold capitalize">
          {displayDate.toLocaleString('es-ES', { month: 'long' })}
        </h2>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-2 bg-slate-800 rounded">
            <ChevronLeft />
          </button>
          <button onClick={nextMonth} className="p-2 bg-slate-800 rounded">
            <ChevronRight />
          </button>
        </div>
      </div>

      {/* Calendario Simple */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs mb-6">
        {['D', 'L', 'M', 'X', 'J', 'V', 'S'].map((d) => (
          <div key={d} className="text-slate-500">
            {d}
          </div>
        ))}
        {calendarDays.map((day, i) => {
          const dateStr = day
            ? `${currentYear}-${String(currentMonth + 1).padStart(
                2,
                '0'
              )}-${String(day).padStart(2, '0')}`
            : '';
          const hasPlan = plans.some(
            (p) => p.date === dateStr && p.status !== 'cancelled'
          );
          const hasBday = users.some((u) => {
            const [m, d] = u.birthday.split('-');
            return parseInt(m) - 1 === currentMonth && parseInt(d) === day;
          });

          return (
            <div
              key={i}
              className={`aspect-square flex flex-col items-center justify-center rounded-lg ${
                !day ? '' : 'bg-slate-900'
              }`}
            >
              {day && (
                <>
                  <span
                    className={`text-xs ${
                      day === today.getDate() &&
                      currentMonth === today.getMonth()
                        ? 'text-indigo-400 font-bold'
                        : 'text-slate-400'
                    }`}
                  >
                    {day}
                  </span>
                  <div className="flex gap-0.5 mt-1">
                    {hasPlan && (
                      <div className="w-1 h-1 bg-emerald-500 rounded-full"></div>
                    )}
                    {hasBday && <Cake size={8} className="text-pink-500" />}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <h3 className="text-xs font-bold uppercase text-slate-500 mb-4">
        Planes del Mes
      </h3>
      <div className="space-y-4 flex-1 overflow-y-auto mb-4">
        {plans
          .filter((p) => {
            const d = new Date(p.date);
            return (
              d.getMonth() === currentMonth && d.getFullYear() === currentYear
            );
          })
          .map((p) => {
            const isGoing = p.votes.includes(currentUser.uid);
            return (
              <div
                key={p.id}
                className="bg-slate-900 border border-slate-800 p-5 rounded-3xl relative"
              >
                <div className="absolute top-3 right-3 flex gap-1">
                  {p.status === 'confirmed' && (
                    <CheckCircle size={16} className="text-emerald-500" />
                  )}
                  {p.status === 'cancelled' && (
                    <Ban size={16} className="text-red-500" />
                  )}
                </div>
                <h3
                  className={`font-bold text-lg ${
                    p.status === 'cancelled' ? 'line-through opacity-50' : ''
                  }`}
                >
                  {p.title}
                </h3>
                <p className="text-xs text-slate-500 mb-4 flex gap-2">
                  <CalendarIcon size={12} /> {p.date}
                </p>
                {p.status !== 'cancelled' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => onToggleVote(p)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold ${
                        isGoing
                          ? 'bg-indigo-600'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isGoing ? '¡Voy!' : 'Me apunto'}{' '}
                      {p.votes.length > 0 && `(${p.votes.length})`}
                    </button>
                    {p.status !== 'confirmed' && (
                      <button
                        onClick={() => onChangeStatus(p.id, 'confirmed')}
                        className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl"
                      >
                        <Check size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => onChangeStatus(p.id, 'cancelled')}
                      className="p-2 bg-red-500/10 text-red-500 rounded-xl"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        {users.map((u) => {
          const [m, d] = u.birthday.split('-');
          if (parseInt(m) - 1 === currentMonth) {
            return (
              <div
                key={u.id}
                className="bg-pink-500/10 border border-pink-500/20 p-4 rounded-3xl flex items-center gap-3"
              >
                <Cake className="text-pink-500" />
                <span className="text-sm text-pink-200">
                  Cumple de {u.name} ({d})
                </span>
              </div>
            );
          }
          return null;
        })}
      </div>
      <form
        onSubmit={add}
        className="bg-slate-900 p-4 rounded-[2rem] border border-slate-800"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nuevo plan..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm mb-2 outline-none text-white"
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm outline-none text-slate-400"
          />
          <button type="submit" className="bg-indigo-600 rounded-xl px-4">
            <Plus size={20} />
          </button>
        </div>
      </form>
    </div>
  );
}

function SocialView({
  posts,
  users,
  currentUser,
  profile,
  onCreatePost,
  onToggleLike,
}) {
  const [input, setInput] = useState('');
  const add = (e) => {
    e.preventDefault();
    if (input) {
      onCreatePost(input, 'text', 'General');
      setInput('');
    }
  };

  return (
    <div className="p-6 pb-32 h-full flex flex-col">
      <h2 className="text-2xl font-bold mb-4">Feed</h2>
      <div className="flex-1 overflow-y-auto space-y-4">
        <form
          onSubmit={add}
          className="bg-slate-900 p-4 rounded-3xl border border-slate-800 flex gap-3 items-center"
        >
          <img src={profile?.avatar} className="w-10 h-10 rounded-full" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="¿Qué cuentas?"
            className="bg-transparent flex-1 text-sm outline-none text-white"
          />
          <button type="submit">
            <Send size={16} className="text-indigo-500" />
          </button>
        </form>
        {posts.map((post) => {
          const author = users.find((u) => u.id === post.userId);
          return (
            <div
              key={post.id}
              className="bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden"
            >
              <div className="p-4 pb-2 flex gap-3 items-center">
                <img src={author?.avatar} className="w-8 h-8 rounded-full" />
                <span className="font-bold text-sm">{author?.name}</span>
              </div>
              <div className="bg-black p-8 text-center">
                <p className="font-serif italic text-slate-200">
                  "{post.content}"
                </p>
              </div>
              <div className="p-4 pt-3 flex gap-4">
                <button onClick={() => onToggleLike(post)}>
                  <Heart
                    size={24}
                    className={
                      post.likes.includes(currentUser.uid)
                        ? 'fill-rose-500 text-rose-500'
                        : 'text-white'
                    }
                  />
                </button>
                <p className="text-sm font-bold mt-1">
                  {post.likes.length} likes
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProfileView({ profile, stories, onUpdateProfile, goBack, group }) {
  const myStories = stories.filter((s) => s.userId === profile.id);
  const changeAvatar = () =>
    onUpdateProfile({
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${
        profile.name + Date.now()
      }&backgroundColor=b6e3f4`,
    });

  return (
    <div className="p-6 pb-32 animate-fade-in">
      <button
        onClick={goBack}
        className="mb-4 text-slate-400 hover:text-white flex items-center gap-2"
      >
        <ArrowLeft size={20} /> Volver
      </button>
      <div className="flex flex-col items-center mb-8">
        <div className="relative">
          <img
            src={profile.avatar}
            className="w-28 h-28 rounded-full border-4 border-slate-800"
          />
          <button
            onClick={changeAvatar}
            className="absolute bottom-0 right-0 p-2 bg-indigo-600 rounded-full"
          >
            <Edit2 size={16} />
          </button>
        </div>
        <h2 className="text-2xl font-bold mt-4">{profile.name}</h2>
      </div>
      {group && (
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl mb-8 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-slate-500 uppercase font-bold">
              Comunidad
            </p>
            <p className="font-bold">{group.name}</p>
          </div>
          <div className="bg-indigo-600/20 text-indigo-400 px-3 py-1 rounded-xl text-xs font-bold">
            {group.code}
          </div>
        </div>
      )}
      <h3 className="font-bold text-sm mb-4 flex items-center gap-2 text-slate-400 uppercase">
        <Archive size={14} /> Archivo
      </h3>
      <div className="grid grid-cols-3 gap-2">
        {myStories.map((s) => (
          <div
            key={s.id}
            className="aspect-[3/4] bg-slate-800 rounded-xl overflow-hidden"
          >
            <img src={s.img} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

function RankingModal({ users, onClose }) {
  const sorted = [...users].sort(
    (a, b) => (b.weeklyStreak || 0) - (a.weeklyStreak || 0)
  );
  return (
    <div className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center p-6">
      <button
        onClick={onClose}
        className="absolute top-6 right-6 p-2 bg-slate-800 rounded-full"
      >
        <X />
      </button>
      <Trophy size={48} className="text-yellow-400 mb-4" />
      <h2 className="text-2xl font-black mb-8">RANKING SEMANAL</h2>
      <div className="w-full space-y-3">
        {sorted.map((u, i) => (
          <div
            key={u.id}
            className={`flex items-center gap-4 p-3 rounded-2xl border ${
              i === 0
                ? 'bg-yellow-500/10 border-yellow-500/50'
                : 'bg-slate-900 border-slate-800'
            }`}
          >
            <span className="font-black w-6 text-center">{i + 1}</span>
            <img src={u.avatar} className="w-10 h-10 rounded-full" />
            <span className="font-bold text-sm flex-1">{u.name}</span>
            <span className="font-bold text-xs flex items-center gap-1">
              <Flame
                size={12}
                className="text-orange-500"
                fill="currentColor"
              />{' '}
              {u.weeklyStreak || 0}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StoryViewer({ userId, stories, users, onClose }) {
  const u = users.find((u) => u.id === userId);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => {
      if (idx < stories.length - 1) setIdx((i) => i + 1);
      else onClose();
    }, 4000);
    return () => clearTimeout(t);
  }, [idx]);

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col">
      <div className="absolute top-0 w-full p-4 pt-8 bg-gradient-to-b from-black/80 to-transparent flex justify-between items-center">
        <div className="flex gap-2 items-center">
          <img src={u?.avatar} className="w-8 h-8 rounded-full" />
          <span className="font-bold text-sm">{u?.name}</span>
        </div>
        <button onClick={onClose}>
          <X />
        </button>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <img src={stories[idx].img} className="w-full h-full object-cover" />
      </div>
    </div>
  );
}
