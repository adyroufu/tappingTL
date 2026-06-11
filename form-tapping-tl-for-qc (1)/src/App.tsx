import React, { useState, useMemo, useEffect } from 'react';
import { FileSpreadsheet, ImagePlus, Menu, Save, Trash2, UserCheck, X, ZoomIn, LogIn, LogOut, Loader2, Clock, CalendarDays, ExternalLink, Share2 } from 'lucide-react';
import { evaluationData, AspekPenilaian, ObjekPenilaian, DetailParameter } from './data';
import { auth, googleProvider, db } from './firebase';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { collection, addDoc, getDocs, query, orderBy, deleteDoc, doc, setDoc, getDoc } from 'firebase/firestore';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

type AgentInfo = {
  namaTL: string;
  namaAgent: string;
  nik: string;
  tgl: string;
  msisdn: string;
  custId: string;
  permasalahan: string;
};

export default function App() {
  const [activeAspek, setActiveAspek] = useState<string>(evaluationData[0].id);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState<'form' | 'history'>('form');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [remoteCaptures, setRemoteCaptures] = useState<string[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const loginGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
          console.warn("Proses login dibatalkan oleh pengguna (popup ditutup).");
      } else if (error.code === 'auth/unauthorized-domain' || error.message?.includes('unauthorized-domain') || error.message?.includes('authDomain')) {
          const errMsg = "Gagal login: Domain aplikasi belum terdaftar sebagai 'Authorized Domain' di Firebase Console Anda.\n\nSilakan buka Firebase Console -> Authentication -> Settings -> Authorized Domains, kemudian tambahkan kedua domain ini:\n1. ais-dev-javkkrgiclrssgqooxinkq-640400296155.asia-southeast1.run.app\n2. ais-pre-javkkrgiclrssgqooxinkq-640400296155.asia-southeast1.run.app";
          setAuthError(errMsg);
          alert(errMsg);
      } else {
          const errMsg = `Gagal login: ${error.message || error}`;
          setAuthError(errMsg);
          alert(errMsg);
      }
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  useEffect(() => {
    const fetchActiveForm = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'app_state', 'active_form'));
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.agentInfo) {
            setAgentInfo(prev => ({ ...prev, ...data.agentInfo, namaTL: prev.namaTL || '' }));
          }
          if (data.captureUrls) {
            setRemoteCaptures(data.captureUrls);
          }
        }
      } catch (err: any) {
        console.error("Gagal menarik data active form:", err);
        if (err?.message?.includes("Missing or insufficient permissions")) {
          handleFirestoreError(err, OperationType.GET, 'app_state/active_form');
        }
      }
    };
    fetchActiveForm();
  }, []);

  const handlePublishForm = async () => {
    if (!currentUser) return;
    setIsPublishing(true);
    try {
      const finalCaptureUrls = [...remoteCaptures, ...captures];
      
      await setDoc(doc(db, 'app_state', 'active_form'), {
        agentInfo: { ...agentInfo, namaTL: '' },
        captureUrls: finalCaptureUrls,
        updatedAt: new Date().toISOString()
      });

      setRemoteCaptures(finalCaptureUrls);
      setCaptures([]);
      
      alert("Berhasil! Data formulir dan foto sekarang disematkan (di-pin) secara publik via Firestore.");
    } catch (err: any) {
      console.error("Publish error:", err);
      if (err?.message?.includes("Missing or insufficient permissions")) {
        handleFirestoreError(err, OperationType.WRITE, 'app_state/active_form');
      }
      alert(`Gagal mempublikasikan form: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsPublishing(false);
    }
  };

  const removeRemoteCapture = async (index: number) => {
    if (!currentUser) return;
    const newRemotes = remoteCaptures.filter((_, i) => i !== index);
    setRemoteCaptures(newRemotes);
    try {
      await setDoc(doc(db, 'app_state', 'active_form'), {
        agentInfo: { ...agentInfo, namaTL: '' },
        captureUrls: newRemotes,
        updatedAt: new Date().toISOString()
      });
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes("Missing or insufficient permissions")) {
        handleFirestoreError(err, OperationType.WRITE, 'app_state/active_form');
      }
    }
  };

  const [agentInfo, setAgentInfo] = useState<AgentInfo>(() => {
    const saved = localStorage.getItem('form_tapping_agent_info');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Gagal memuat local draft agentInfo:", e);
      }
    }
    return {
      namaTL: '',
      namaAgent: '',
      nik: '',
      tgl: '',
      msisdn: '',
      custId: '',
      permasalahan: '',
    };
  });

  const [checks, setChecks] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('form_tapping_checks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Gagal memuat local draft checks:", e);
      }
    }
    const initialState: Record<string, boolean> = {};
    evaluationData.forEach((aspek) => {
      aspek.objeks.forEach((objek) => {
        objek.details.forEach((detail) => {
          initialState[detail.id] = true;
        });
      });
    });
    return initialState;
  });

  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Simpan draft agentInfo & checks ke localStorage ketika ada perubahan nilai
  useEffect(() => {
    localStorage.setItem('form_tapping_agent_info', JSON.stringify(agentInfo));
  }, [agentInfo]);

  useEffect(() => {
    localStorage.setItem('form_tapping_checks', JSON.stringify(checks));
  }, [checks]);

  const resetFormState = () => {
    setAgentInfo((prev) => ({
      namaTL: prev.namaTL, // Tetap pertahankan nama TL evaluator demi kenyamanan
      namaAgent: '',
      nik: '',
      tgl: '',
      msisdn: '',
      custId: '',
      permasalahan: '',
    }));
    setCaptures([]);
    
    // Reset ceklis kembali ke default (true)
    const initialState: Record<string, boolean> = {};
    evaluationData.forEach((aspek) => {
      aspek.objeks.forEach((objek) => {
        objek.details.forEach((detail) => {
          initialState[detail.id] = true;
        });
      });
    });
    setChecks(initialState);
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
          resolve(dataUrl);
        };
        img.onerror = (e) => reject(e);
      };
      reader.onerror = (e) => reject(e);
    });
  };

  const [captures, setCaptures] = useState<string[]>(() => {
    const saved = localStorage.getItem('form_tapping_captures');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Gagal memuat local draft captures:", e);
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('form_tapping_captures', JSON.stringify(captures));
  }, [captures]);
  
  // Author is strictly restricted to adyroufu@gmail.com
  const isAuthor = currentUser?.email?.toLowerCase() === 'adyroufu@gmail.com';
  
  const [viewImage, setViewImage] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files) as File[];
      for (const file of filesArray) {
        try {
          const compressedBase64 = await compressImage(file);
          setCaptures((prev) => [...prev, compressedBase64]);
        } catch (error) {
          console.error("Gagal mengolah gambar:", error);
          alert("Gagal membaca salah satu gambar.");
        }
      }
    }
  };

  const removeCapture = (indexToRemove: number) => {
    setCaptures((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleAgentInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAgentInfo((prev) => ({ ...prev, [name]: value }));
  };

  const toggleCheck = (id: string) => {
    setChecks((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const setObjekChecks = (objek: ObjekPenilaian, value: boolean) => {
    setChecks((prev) => {
      const newChecks = { ...prev };
      objek.details.forEach((detail) => {
        newChecks[detail.id] = value;
      });
      return newChecks;
    });
  };

  // Calculate scores
  const scoreSummary = useMemo(() => {
    let totalMaxScore = 0;
    let totalAchievedScore = 0;

    const aspekScores = evaluationData.map((aspek) => {
      let aspekMax = 0;
      let aspekAchieved = 0;

      const objekScores = aspek.objeks.map((objek) => {
        aspekMax += objek.weight;
        totalMaxScore += objek.weight;

        let checkedCount = 0;
        objek.details.forEach((detail) => {
          if (checks[detail.id]) checkedCount++;
        });

        // Jika salah satu tidak terceklis, maka nilainya menjadi 0 (All-or-Nothing per Objek)
        const score = (objek.details.length > 0 && checkedCount === objek.details.length) ? objek.weight : 0;
        aspekAchieved += score;
        totalAchievedScore += score;

        return {
          id: objek.id,
          name: objek.name,
          max: objek.weight,
          achieved: score,
          checkedCount,
          totalCount: objek.details.length
        };
      });

      return {
        id: aspek.id,
        name: aspek.name,
        max: aspekMax,
        achieved: aspekAchieved,
        objekScores,
      };
    });

    // Handle NaN if weights are 0
    const finalScore = totalMaxScore === 0 ? 0 : (totalAchievedScore / totalMaxScore) * 100;

    return {
      totalMaxScore,
      totalAchievedScore,
      finalScore,
      aspekScores,
    };
  }, [checks]);

  const handleSave = async () => {
    if (!agentInfo.namaAgent || !agentInfo.nik) {
      alert("Harap isi Nama Agent dan NIK terlebih dahulu.");
      return;
    }

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      // Tidak perlu lagi upload Firebase Storage. Gambar sudah Base64 dari local/remote.
      const captureUrls: string[] = [...remoteCaptures, ...captures];

      // Format data untuk mempermudah Export Excel/Spreadsheet sesuai susunan kolom (Tabular Format)
      const spreadsheetData: Record<string, string | number> = {
        "Nama TL": agentInfo.namaTL,
        "Nama Agent": agentInfo.namaAgent,
        "NIK / User ID": agentInfo.nik,
        "TANGGAL (TGL)": agentInfo.tgl,
        "Msisdn/No Indihome": agentInfo.msisdn,
        "Cust ID": agentInfo.custId,
        "Permasalahan": agentInfo.permasalahan,
      };

      // Auto-generate Notes
      const autoNotes: Record<string, string> = {};

      evaluationData.forEach((aspek) => {
        let totalAspek = 0;
        aspek.objeks.forEach((objek) => {
          const scoreObj = scoreSummary.aspekScores.find(a => a.id === aspek.id)?.objekScores.find(o => o.id === objek.id);
          const achieved = scoreObj ? scoreObj.achieved : 0;
          totalAspek += achieved;
          
          // Auto-generate notes based on unchecked items
          const uncheckedDetails = objek.details.filter(d => !checks[d.id]);
          const strNotes = uncheckedDetails.length > 0 
            ? uncheckedDetails.map(d => d.text).join(", ") 
            : "";
          autoNotes[objek.id] = strNotes;

          spreadsheetData[objek.name] = achieved;
          spreadsheetData[`Notes_${objek.name}`] = strNotes;
        });
        spreadsheetData[`Total ${aspek.name.replace(' Compliance', '')}`] = totalAspek;
      });
      spreadsheetData["Overall Score"] = scoreSummary.finalScore;

      // 2. Save Document to Firestore
      const evaluationDataPayload = {
        uid: currentUser ? currentUser.uid : 'guest',
        authorEmail: currentUser ? (currentUser.email || '') : 'guest',
        agentInfo,
        score: {
          finalScore: scoreSummary.finalScore,
          totalMaxScore: scoreSummary.totalMaxScore,
          totalAchievedScore: scoreSummary.totalAchievedScore
        },
        checks,
        notes: autoNotes, // auto generated instead of manual
        spreadsheetData, 
        captureUrls: captureUrls,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'evaluations'), evaluationDataPayload);
      
      setSaveSuccess(true);
      resetFormState(); // Mengosongkan form & capture local setelah evaluasi tersimpan di DB
      setTimeout(() => setSaveSuccess(false), 3000); // Hide success message after 3 seconds
      
    } catch (error: any) {
      console.error("Kesalahan saat menyimpan data:", error);
      
      // Implement specific logic for Firestore Permissions error
      if (error?.message?.includes("Missing or insufficient permissions")) {
          handleFirestoreError(error, OperationType.CREATE, 'evaluations');
      } else {
        alert("Gagal menyimpan data: " + error.message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const activeAspekData = evaluationData.find((a) => a.id === activeAspek);

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans text-gray-800">
      {/* Top Header */}
      <header className="bg-blue-700 text-white shadow-md z-20 flex items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-1 hover:bg-blue-600 rounded"
          >
            <Menu size={24} />
          </button>
          <FileSpreadsheet size={28} className="text-blue-200" />
          <h1 className="text-xl font-semibold tracking-wide">Form Tapping TL for QC</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex bg-blue-800/80 p-1 rounded-lg text-sm mr-2 shadow-inner border border-blue-600/30">
             <button 
               onClick={() => setCurrentTab('form')} 
               className={`px-4 py-1.5 rounded-md font-medium transition-colors ${currentTab === 'form' ? 'bg-white text-blue-700 shadow-sm' : 'text-blue-100 hover:text-white'}`}
             >
               Isi Form
             </button>
             <button 
               onClick={() => setCurrentTab('history')} 
               className={`px-4 py-1.5 rounded-md font-medium transition-colors ${currentTab === 'history' ? 'bg-white text-blue-700 shadow-sm' : 'text-blue-100 hover:text-white'}`}
             >
               Riwayat
             </button>
          </div>
          {currentUser ? (
            <div className="hidden md:flex items-center gap-3">
              {isAuthor ? (
                <div className="flex items-center gap-2 bg-green-500/20 px-3 py-1.5 rounded-lg border border-green-400/50 text-sm">
                   <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                   <span className="text-green-100 font-medium select-none">Admin Author</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-gray-500/20 px-3 py-1.5 rounded-lg border border-gray-400/50 text-sm" title="Bukan akun author">
                   <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                   <span className="text-gray-200 font-medium select-none">Guest login</span>
                </div>
              )}
              <button 
                onClick={logout} 
                className="text-blue-200 hover:text-white p-1.5 transition-colors group flex items-center gap-1 text-sm bg-blue-800 hover:bg-blue-600 rounded-lg px-2 border border-blue-500/30"
              >
                <img src={currentUser.photoURL || ''} alt="Avatar" className="w-5 h-5 rounded-full" />
                <span className="hidden lg:inline-block truncate max-w-[100px]">{currentUser.displayName?.split(' ')[0]}</span>
                <LogOut size={16} className="ml-1 opacity-70 group-hover:opacity-100" />
              </button>
            </div>
          ) : (
            <button 
              onClick={loginGoogle}
              className="hidden md:flex items-center gap-2 bg-white text-blue-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-gray-100 transition-colors shadow-sm"
            >
              <LogIn size={16} />
              Login Gmail utk Akses Author
            </button>
          )}

          <div className="text-right hidden md:block">
            <div className="text-xs text-blue-200 uppercase tracking-wider font-semibold">Overall Score</div>
            <div className="text-2xl font-bold">{scoreSummary.finalScore.toFixed(1)}%</div>
          </div>
          {currentTab === 'form' && (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowResetConfirm(true)}
                className="bg-blue-800/80 text-blue-100 hover:text-white hover:bg-blue-800 border border-blue-600/35 px-3 py-2 rounded-md font-medium text-sm flex items-center gap-1.5 transition-colors shadow-sm"
                title="Reset/kosongkan isi draf form untuk evaluasi baru"
              >
                <Trash2 size={16} />
                <span className="hidden lg:inline">Reset Form</span>
              </button>
              <button 
                className={`${saveSuccess ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-green-500 hover:bg-green-600'} text-white px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed`}
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                <span className="hidden sm:inline">
                  {isSaving ? 'Menyimpan...' : saveSuccess ? 'Tersimpan!' : 'Save Evaluasi'}
                </span>
              </button>
            </div>
          )}
        </div>
      </header>

      {currentTab === 'history' ? (
        <HistoryView setViewImage={setViewImage} isAuthor={!!currentUser && isAuthor} />
      ) : (
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside
          className={`
            fixed md:static inset-y-0 left-0 z-10
            w-64 bg-white border-r border-gray-200 shadow-xl md:shadow-none
            transform transition-transform duration-300 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
            flex flex-col
          `}
        >
          <div className="flex justify-between items-center p-4 border-b border-gray-100 md:hidden">
            <span className="font-semibold text-gray-700">Menu</span>
            <button onClick={() => setSidebarOpen(false)} className="text-gray-500 hover:bg-gray-100 p-1 rounded">
               <X size={20} />
            </button>
          </div>
          
          <div className="overflow-y-auto flex-1 py-4">
            <div className="px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Aspek Penilaian
            </div>
            <nav className="space-y-1 px-2">
              {evaluationData.map((aspek) => {
                const isActive = activeAspek === aspek.id;
                const scoreData = scoreSummary.aspekScores.find(s => s.id === aspek.id);
                const scorePerc = scoreData?.max && scoreData.max > 0 ? (scoreData.achieved / scoreData.max) * 100 : 0;
                
                return (
                  <button
                    key={aspek.id}
                    onClick={() => {
                        setActiveAspek(aspek.id);
                        setSidebarOpen(false);
                    }}
                    className={`
                      w-full text-left px-3 py-3 rounded-lg flex items-center justify-between text-sm transition-colors
                      ${isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}
                    `}
                  >
                    <span className="truncate pr-2">{aspek.name}</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${scorePerc >= 80 ? 'bg-green-100 text-green-700' : scorePerc >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                        {Math.round(scorePerc)}%
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
          
          {/* Responsive Sidebar Auth Section */}
          <div className="p-4 border-t border-gray-100 bg-gray-50 space-y-3">
            {currentUser ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt="Avatar" className="w-10 h-10 rounded-full border border-blue-200" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-10 h-10 rounded-full border border-blue-200 bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-lg">
                      {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : 'U'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{currentUser.displayName || 'User'}</p>
                    <p className="text-xs text-gray-400 truncate">{currentUser.email}</p>
                  </div>
                </div>
                {isAuthor ? (
                  <div className="flex items-center gap-2 bg-green-500/10 text-green-700 px-3 py-1.5 rounded-lg border border-green-200/50 text-xs font-semibold">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Admin Author</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-gray-500/10 text-gray-600 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold" title="Bukan akun author">
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    <span>Guest login (Bukan Author)</span>
                  </div>
                )}
                <button
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-red-200"
                >
                  <LogOut size={16} />
                  Keluar / Logout
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-gray-500 text-center">Login untuk mendapatkan akses edit penuh form.</p>
                <button
                  onClick={loginGoogle}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm"
                >
                  <LogIn size={16} />
                  Login via Google
                </button>
              </div>
            )}
            {authError && (
              <div className="text-[10px] leading-relaxed text-red-600 bg-red-50 border border-red-100 p-2.5 rounded-lg whitespace-pre-line mt-1 font-medium">
                {authError}
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          
          {/* Overlay for mobile sidebar */}
          {sidebarOpen && (
            <div 
              className="absolute inset-0 bg-black/20 z-0 md:hidden" 
              onClick={() => setSidebarOpen(false)}
            />
          )}

          <div className="flex-1 overflow-y-auto bg-gray-50 p-4 sm:p-6 lg:p-8 space-y-6">
            
            {/* Agent Information Form Section */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
               <div className="bg-gray-50 px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                 <div className="flex items-center gap-2">
                   <UserCheck className="text-blue-600" size={20} />
                   <h2 className="font-semibold text-gray-800">Informasi Agen & Evaluasi</h2>
                 </div>
                 {isAuthor && (
                   <button
                     onClick={handlePublishForm}
                     disabled={isPublishing}
                     className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1 transition-colors disabled:opacity-50"
                     title="Tampilkan data ini ke semua evaluator yang membuka web"
                   >
                     {isPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
                     {isPublishing ? 'Mempublikasi...' : 'Publikasikan Kasus'}
                   </button>
                 )}
               </div>
               <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                 {[
                   { label: 'Nama TL', name: 'namaTL', placeholder: 'Masukkan nama TL' },
                   { label: 'Nama Agent', name: 'namaAgent', placeholder: 'Agent Name', protected: true },
                   { label: 'NIK / User ID', name: 'nik', placeholder: 'ID Agent', protected: true },
                   { label: 'TANGGAL (TGL)', name: 'tgl', placeholder: 'YYYY-MM-DD', type: 'date', protected: true },
                   { label: 'Msisdn/No Indihome', name: 'msisdn', placeholder: '0812...', protected: true },
                   { label: 'Cust ID', name: 'custId', placeholder: 'ID Pelanggan', protected: true },
                   { label: 'Permasalahan', name: 'permasalahan', placeholder: 'Deskripsi singkat', protected: true },
                 ].map((field) => {
                   const isDisabled = field.protected && !isAuthor;
                   return (
                     <div key={field.name}>
                       <label className="block text-xs font-medium text-gray-500 mb-1">
                         {field.label}
                         {field.protected && !isAuthor && <span className="ml-1 text-red-500" title="Hanya Author yang dapat mengedit ini" aria-label="Locked">🔒</span>}
                       </label>
                       <input
                         type={field.type || 'text'}
                         name={field.name}
                         value={agentInfo[field.name as keyof AgentInfo]}
                         onChange={handleAgentInfoChange}
                         placeholder={field.placeholder}
                         disabled={isDisabled}
                         className={`w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow ${isDisabled ? 'bg-gray-100 cursor-not-allowed text-gray-400' : 'bg-white'}`}
                       />
                     </div>
                   );
                 })}
               </div>
            </section>

            {/* Upload Capture Section */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
               <div className="bg-gray-50 px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                 <ImagePlus className="text-blue-600" size={20} />
                 <h2 className="font-semibold text-gray-800">Bukti Capture Interaksi</h2>
               </div>
               <div className="p-5">
                 <div className="flex flex-wrap gap-4 mb-4">
                    {remoteCaptures.map((url, index) => (
                      <div key={`remote-${index}`} className="relative group rounded-lg overflow-hidden border border-blue-200 shadow-sm w-32 h-32 flex-shrink-0 cursor-pointer" onClick={() => setViewImage(url)}>
                        <img src={url} alt={`Remote Capture ${index + 1}`} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                          <ZoomIn className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" size={24} />
                        </div>
                        {isAuthor && (
                          <button
                            onClick={(e) => { e.stopPropagation(); removeRemoteCapture(index); }}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
                            title="Hapus gambar"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 bg-blue-600/80 text-white text-[10px] text-center py-0.5">
                          Dari Author
                        </div>
                      </div>
                    ))}
                   {captures.map((url, index) => (
                     <div key={`local-${index}`} className="relative group rounded-lg overflow-hidden border border-gray-200 shadow-sm w-32 h-32 flex-shrink-0 cursor-pointer" onClick={() => setViewImage(url)}>
                       <img src={url} alt={`Capture ${index + 1}`} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                       <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                         <ZoomIn className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" size={24} />
                       </div>
                       {isAuthor && (
                         <button
                           onClick={(e) => { e.stopPropagation(); removeCapture(index); }}
                           className="absolute top-1 right-1 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
                           title="Hapus gambar"
                         >
                           <Trash2 size={14} />
                         </button>
                       )}
                     </div>
                   ))}
                   {isAuthor && (
                     <label className="w-32 h-32 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 hover:border-blue-400 transition-colors flex-shrink-0 text-gray-500 hover:text-blue-500">
                       <ImagePlus size={24} className="mb-2 text-gray-400 group-hover:text-blue-500" />
                       <span className="text-xs font-medium text-center px-2">Tambah<br/>Capture</span>
                       <input 
                         type="file" 
                         accept="image/*" 
                         multiple 
                         onChange={handleImageUpload} 
                         className="hidden" 
                       />
                     </label>
                   )}
                 </div>
                 {captures.length === 0 && remoteCaptures.length === 0 && (
                   <p className="text-sm text-gray-500">
                     {isAuthor 
                       ? "Belum ada capture yang diunggah. Klik tombol tambah untuk mengunggah screenshot dari interaksi pelanggan."
                       : "Belum ada capture interaksi yang dilampirkan oleh Author."}
                   </p>
                 )}
               </div>
            </section>

            {/* Checklist Section */}
            {activeAspekData && (
              <section className="space-y-6">
                <div className="pb-2 border-b border-gray-200">
                   <h2 className="text-2xl font-bold text-gray-800">{activeAspekData.name}</h2>
                   <p className="text-sm text-gray-500">Isi parameter evaluasi di bawah ini secara objektif.</p>
                </div>

                <div className="space-y-5">
                  {activeAspekData.objeks.map((objek) => {
                    const scoreObj = scoreSummary.aspekScores.find(a => a.id === activeAspek)?.objekScores.find(o => o.id === objek.id);
                    const isAllChecked = objek.details.every(d => checks[d.id]);
                    
                    return (
                      <div key={objek.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        
                        <div className="bg-gray-50 px-5 py-3 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                           <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-gray-800">{objek.name}</h3>
                              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-medium">
                                Weight: {objek.weight}
                              </span>
                           </div>
                           <div className="flex items-center gap-4 text-sm w-full sm:w-auto">
                              <button 
                                onClick={() => setObjekChecks(objek, !isAllChecked)}
                                className="text-blue-600 hover:text-blue-800 font-medium text-xs px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                              >
                                {isAllChecked ? 'Uncheck All' : 'Check All'}
                              </button>
                              <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-md border border-gray-200 shadow-sm ml-auto sm:ml-0">
                                 <span className="text-gray-500">Score:</span>
                                 <span className="font-bold text-gray-800">{scoreObj?.achieved.toFixed(1)} <span className="text-gray-400 font-normal">/ {scoreObj?.max}</span></span>
                              </div>
                           </div>
                        </div>
                        
                        <div className="divide-y divide-gray-100">
                          {objek.details.map((detail) => (
                            <label 
                              key={detail.id} 
                              className="flex items-start gap-4 p-4 hover:bg-blue-50/50 cursor-pointer transition-colors group"
                            >
                              <div className="flex-shrink-0 pt-0.5">
                                <input
                                  type="checkbox"
                                  checked={!!checks[detail.id]}
                                  onChange={() => toggleCheck(detail.id)}
                                  className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                                />
                              </div>
                              <div className="flex-1">
                                <span className={`text-sm ${checks[detail.id] ? 'text-gray-800' : 'text-gray-600'}`}>
                                  {detail.text}
                                </span>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
      )}

      {/* Image Viewer Modal */}
      {viewImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity"
          onClick={() => setViewImage(null)}
        >
          <div className="relative w-full max-w-5xl max-h-[90vh] flex items-center justify-center p-4">
            <button
              onClick={() => setViewImage(null)}
              className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full transition-colors z-10 backdrop-blur-md"
            >
              <X size={24} />
            </button>
            <img 
              src={viewImage} 
              alt="View Fullscreen" 
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" 
              onClick={(e) => e.stopPropagation()} // Prevent bubbling up to close modal
            />
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
           <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
              <h3 className="text-lg font-bold text-gray-800 mb-2">Reset Form Draft?</h3>
              <p className="text-gray-600 text-sm mb-6">Apakah Anda yakin ingin mengosongkan semua isian dan bukti screenshot dari draf ini? Nama TL Anda akan tetap dipertahankan.</p>
              <div className="flex gap-3 justify-end">
                 <button 
                   onClick={() => setShowResetConfirm(false)}
                   className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                 >
                   Batal
                 </button>
                 <button 
                   onClick={() => {
                     resetFormState();
                     setShowResetConfirm(false);
                   }}
                   className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer"
                 >
                   Ya, Reset
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}

type EvaluationRecord = {
  id: string;
  agentInfo: AgentInfo;
  score: { finalScore: number, totalMaxScore: number, totalAchievedScore: number };
  captureUrls: string[];
  createdAt: string;
  authorEmail: string;
  spreadsheetData?: Record<string, string | number>;
};

function HistoryView({ setViewImage, isAuthor }: { setViewImage: (url: string) => void, isAuthor: boolean }) {
  const [records, setRecords] = useState<EvaluationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Custom states for modals (window.confirm can be blocked by browsers inside some iframe sandboxes)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const q = query(collection(db, 'evaluations'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const fetchedRecords: EvaluationRecord[] = [];
        querySnapshot.forEach((docSnapshot) => {
           fetchedRecords.push({ id: docSnapshot.id, ...docSnapshot.data() } as EvaluationRecord);
        });
        setRecords(fetchedRecords);
      } catch (error: any) {
        console.error("Gagal mengambil riwayat:", error);
        if (error?.message?.includes("Missing or insufficient permissions")) {
          handleFirestoreError(error, OperationType.LIST, 'evaluations');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const executeDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'evaluations', id));
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (error: any) {
      console.error("Gagal menghapus:", error);
      if (error?.message?.includes("Missing or insufficient permissions")) {
        handleFirestoreError(error, OperationType.DELETE, `evaluations/${id}`);
      }
      alert("Gagal menghapus data.");
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const executeDeleteAll = async () => {
    try {
      setLoading(true);
      await Promise.all(records.map(r => {
        try {
          return deleteDoc(doc(db, 'evaluations', r.id));
        } catch (error: any) {
          if (error?.message?.includes("Missing or insufficient permissions")) {
            handleFirestoreError(error, OperationType.DELETE, `evaluations/${r.id}`);
          }
          throw error;
        }
      }));
      setRecords([]);
    } catch (error: any) {
      console.error("Gagal menghapus semua:", error);
      if (error?.message?.includes("Missing or insufficient permissions")) {
        handleFirestoreError(error, OperationType.DELETE, 'evaluations');
      }
      alert("Gagal menghapus beberapa atau semua data.");
    } finally {
      setLoading(false);
      setConfirmDeleteAll(false);
    }
  };

  if (loading) {
     return <div className="flex-1 flex justify-center items-center"><Loader2 className="animate-spin text-blue-500" size={40} /></div>;
  }

  const exportToCSV = () => {
    if (records.length === 0) return;
    
    // We enforce a highly specific column structure mapping directly to the spreadsheet
    const dataHeaders: string[] = ["Waktu Evaluasi", "Validator/Author", "Nama TL", "Nama Agent", "NIK / User ID", "TANGGAL (TGL)", "Msisdn/No Indihome", "Cust ID", "Permasalahan"];
    const displayHeaders: string[] = [...dataHeaders];

    // Iterating evaluationData to build exactly the sequential structure requested
    evaluationData.forEach(aspek => {
      aspek.objeks.forEach(objek => {
        dataHeaders.push(objek.name);
        displayHeaders.push(objek.name); // E.g., 'Sikap Layanan'
        
        dataHeaders.push(`Notes_${objek.name}`);
        displayHeaders.push("Notes");    // Force display to be literally 'Notes' in Excel
      });
      const totalColName = `Total ${aspek.name.replace(' Compliance', '')}`;
      dataHeaders.push(totalColName);
      displayHeaders.push(totalColName);
    });
    
    dataHeaders.push("Overall Score");
    displayHeaders.push("Overall Score");

    const generateCSV = (recordsData: EvaluationRecord[]) => {
      const csvRows = [];
      // Push the literal UI headers first (with repetitive "Notes")
      csvRows.push(displayHeaders.map(h => `"${h}"`).join(","));
      
      for (const record of recordsData) {
         // Fallback map format for backward compatibility mapping
         const tabular = record.spreadsheetData || ({} as any);
         
         const rowData: any = {
           "Waktu Evaluasi": new Date(record.createdAt).toLocaleString('id-ID'),
           "Validator/Author": record.authorEmail,
           ...tabular
         };
         
         const values = dataHeaders.map(key => {
            let val = rowData[key] !== undefined ? rowData[key] : '';
            // Make sure numbers are formatted without % symbol to allow summing in excel, if dealing with scores
            const escaped = ('' + val).replace(/"/g, '""');
            return `"${escaped}"`;
         });
         csvRows.push(values.join(","));
      }
      return csvRows.join("\n");
    };

    const csvContent = "data:text/csv;charset=utf-8," + "\uFEFF" + generateCSV(records); // include BOM for excel
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Rekap_Evaluasi_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-2xl font-bold flex items-center gap-2"><Clock className="text-blue-600" /> Riwayat Evaluasi</h2>
          {isAuthor && records.length > 0 && (
            <div className="flex gap-2">
              <button 
                onClick={() => setConfirmDeleteAll(true)}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors"
                title="Hapus SEMUA riwayat"
              >
                <Trash2 size={16} />
                <span className="hidden sm:inline">Hapus Semua</span>
              </button>
              <button 
                onClick={exportToCSV}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors"
                title="Unduh format Excel (CSV)"
              >
                <FileSpreadsheet size={16} />
                <span className="hidden sm:inline">Download Excel</span>
              </button>
            </div>
          )}
        </div>
        
        {records.length === 0 ? (
          <div className="bg-white p-8 rounded-xl text-center shadow-sm border border-gray-200 text-gray-500">
             Belum ada data evaluasi yang tersimpan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {records.map((record) => (
                <div key={record.id} className="relative bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                   {isAuthor && (
                     <button
                       onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(record.id); }}
                       className="absolute top-3 right-3 p-1.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg transition-colors z-10"
                       title="Hapus riwayat ini"
                     >
                       <Trash2 size={16} />
                     </button>
                   )}
                   <div className="bg-blue-50/50 px-5 py-4 border-b border-gray-100 flex justify-between items-center pr-12">
                     <div>
                       <h3 className="font-bold text-lg text-gray-800">{record.agentInfo?.namaAgent || 'Anonim'}</h3>
                       <p className="text-xs text-gray-500 font-mono mt-0.5">NIK: {record.agentInfo?.nik || '-'}</p>
                     </div>
                     <div className="text-right">
                       <span className={`text-lg font-black ${record.score.finalScore >= 80 ? 'text-green-600' : record.score.finalScore >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                         {record.score.finalScore.toFixed(1)}%
                       </span>
                       <p className="text-xs text-gray-400 font-medium">Skor Akhir</p>
                     </div>
                   </div>
                   
                   <div className="p-5 space-y-4">
                     <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                       <div>
                         <span className="block text-xs text-gray-400">Nama TL</span>
                         <span className="font-medium truncate block">{record.agentInfo?.namaTL || '-'}</span>
                       </div>
                       <div>
                         <span className="block text-xs text-gray-400">Tanggal</span>
                         <span className="font-medium flex items-center gap-1"><CalendarDays size={14}/> {record.agentInfo?.tgl || '-'}</span>
                       </div>
                       <div className="col-span-2">
                         <span className="block text-xs text-gray-400">Permasalahan</span>
                         <span className="font-medium block truncate" title={record.agentInfo?.permasalahan}>{record.agentInfo?.permasalahan || '-'}</span>
                       </div>
                     </div>
                     
                     {record.captureUrls && record.captureUrls.length > 0 && (
                       <div className="pt-3 border-t border-gray-100 mt-3">
                         <span className="block text-xs text-gray-400 mb-2">Lampiran Bukti ({record.captureUrls.length})</span>
                         <div className="flex gap-2 overflow-x-auto pb-2">
                           {record.captureUrls.map((url, i) => (
                             <img 
                               key={i} 
                               src={url} 
                               alt="lampiran" 
                               onClick={() => setViewImage(url)}
                               className="w-12 h-12 object-cover rounded border border-gray-200 cursor-pointer hover:border-blue-500 hover:opacity-80 transition-all flex-shrink-0" 
                             />
                           ))}
                         </div>
                       </div>
                     )}
                     
                     <div className="text-right text-[10px] text-gray-400 pt-2 border-t border-gray-100 mt-2">
                       Disimpan: {new Date(record.createdAt).toLocaleString('id-ID')}
                     </div>
                   </div>
                </div>
             ))}
          </div>
        )}
      </div>

      {/* Modal Confirm Delete Single */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
           <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
              <h3 className="text-lg font-bold text-gray-800 mb-2">Hapus Data?</h3>
              <p className="text-gray-600 text-sm mb-6">Apakah Anda yakin ingin menghapus data evaluasi ini? Tindakan ini tidak dapat dibatalkan.</p>
              <div className="flex gap-3 justify-end">
                 <button 
                   onClick={() => setConfirmDeleteId(null)}
                   className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                 >
                   Batal
                 </button>
                 <button 
                   onClick={() => executeDelete(confirmDeleteId)}
                   className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
                 >
                   Ya, Hapus
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Modal Confirm Delete All */}
      {confirmDeleteAll && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
           <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border-t-4 border-red-500">
              <h3 className="text-lg font-bold text-gray-800 mb-2 text-red-600 flex items-center gap-2"><Trash2 size={20}/> Peringatan Keras!</h3>
              <p className="text-gray-600 text-sm mb-6">Anda akan menghapus SEMUA data evaluasi yang tersimpan secara permanen. Data tidak akan bisa dikembalikan.</p>
              <div className="flex gap-3 justify-end flex-col sm:flex-row">
                 <button 
                   onClick={() => setConfirmDeleteAll(false)}
                   className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors order-2 sm:order-1"
                 >
                   Batal
                 </button>
                 <button 
                   onClick={executeDeleteAll}
                   className="px-4 py-2 rounded-lg text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-lg shadow-red-500/30 order-1 sm:order-2"
                 >
                   HAPUS SEMUA
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}

