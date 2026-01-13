import React, { useState, useEffect } from 'react';
import { Guitar, Users, Music, Play, ChevronRight, User, Phone, Ticket, Copy, Check, Sparkles, ChevronDown, ArrowLeft, ScanBarcode, Loader2, DollarSign, X, QrCode, AlertCircle, Search, Mic, Disc, Drum } from 'lucide-react';

const Features: React.FC = () => {
  // Reservation Stages: 'intro' | 'form' | 'countSelection' | 'confirm' | 'success' | 'finalGuide' | 'lookup' | 'checkLoading' | 'result' | 'duplicateError'
  const [reserveStage, setReserveStage] = useState<'intro' | 'form' | 'countSelection' | 'confirm' | 'success' | 'finalGuide' | 'lookup' | 'checkLoading' | 'result' | 'duplicateError'>('intro');
  
  // Location Card View State: 'map' | 'parking'
  const [showParking, setShowParking] = useState(false);

  // States for animation and logic
  const [isTearing, setIsTearing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  // New states for copy enforcement
  const [hasCopied, setHasCopied] = useState(false);
  const [showCopyWarning, setShowCopyWarning] = useState(false);
  
  // Playlist Animation State
  const [isListExpanded, setIsListExpanded] = useState(false);

  // Form Data
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    referral: '',
    count: 1
  });

  // Lookup Form Data
  const [lookupData, setLookupData] = useState({
    name: '',
    phone: ''
  });

  // Lookup Result State - Updated to handle status: 'success' | 'pending' | 'notFound'
  const [lookupResult, setLookupResult] = useState<{ status: 'success' | 'pending' | 'notFound'; count?: number; name?: string; phone?: string } | null>(null);

  const TICKET_PRICE = 10000;
  // Members List Sorted Alphabetically (Korean)
  const MEMBERS = [
    '강정구', '강정은', '고예은', '공지윤', '김선우', '류보현', '박이다', 
    '안성준', '안소희', '윤태훈', '이서린', '이정대', '이주영', '이혁준', 
    '최영훈', '한지성', '지인 없음/기타'
  ];

  // Validation Logic
  const isNameValid = /^[가-힣]+$/.test(formData.name);
  const isLookupNameValid = /^[가-힣]+$/.test(lookupData.name);
  const isPhoneValid = formData.phone.length === 4;
  const isFormValid = isNameValid && isPhoneValid && formData.referral !== "";

  // Script URL
  const scriptUrl = "https://script.google.com/macros/s/AKfycbxWhpWls-jnRayrb5XTF300WWHVhI2MfLhB19Vgm6xKNlanGQt6RDRiqNvpbvCemyBj4Q/exec";

  useEffect(() => {
    // Playlist animation loop: Expand for 4s, Collapse for 2s (Total 6s cycle)
    const playlistInterval = setInterval(() => {
        setIsListExpanded(prev => !prev);
    }, 4000); 
    
    return () => { clearInterval(playlistInterval); };
  }, []);

  // Effect to handle real data fetching for ticket lookup
  useEffect(() => {
    if (reserveStage === 'checkLoading') {
        const fetchTicketStatus = async () => {
            try {
                // Construct URL with query params
                const queryParams = new URLSearchParams({
                    name: lookupData.name,
                    phone: lookupData.phone,
                    t: String(Date.now()) // Anti-cache
                });

                const response = await fetch(`${scriptUrl}?${queryParams.toString()}`);
                if (!response.ok) throw new Error("Network error");
                
                const data = await response.json();
                
                // Handle response (could be array or single object depending on server logic)
                const list = Array.isArray(data) ? data : (data.data || [data]);
                
                // Find matching user (Robustness: check again client side just in case)
                const user = list.find((item: any) => {
                    const itemName = item.name || item['성함'] || item['입금자성함'];
                    // Update: Support 'phoneSuffix' and '뒷번호' keys as well
                    const itemPhone = item.phoneSuffix || item.phone || item['연락처'] || item['전화번호'] || item['뒷번호'];
                    
                    // Normalize comparison
                    return itemName === lookupData.name && String(itemPhone).trim() === String(lookupData.phone).trim();
                });

                if (user) {
                    // Status Check: 'ㅇ'
                    const status = user.status || user.confirm || user.check || user['확인상태'] || user['상태'];
                    // Quantity Check: E column data (mapped to keys like count, amount, or qty)
                    const count = user.count || user.amount || user['수량'] || user.qty || 1;

                    // Condition: Status must be exactly 'ㅇ'
                    const isApproved = status === 'ㅇ';
                    
                    if (isApproved) {
                        setLookupResult({
                            status: 'success',
                            count: parseInt(String(count), 10) || 1,
                            name: lookupData.name,
                            phone: lookupData.phone
                        });
                    } else {
                        // Pending approval
                        setLookupResult({ status: 'pending' });
                    }
                } else {
                    // User not found
                    setLookupResult({ status: 'notFound' });
                }
            } catch (error) {
                console.error("Lookup failed", error);
                setLookupResult({ status: 'notFound' });
            } finally {
                setReserveStage('result');
            }
        };

        fetchTicketStatus();
    }
  }, [reserveStage, lookupData.name, lookupData.phone]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleStartTicket = () => {
    if (isTearing) return;
    setIsTearing(true);
    
    // Smooth Press-and-Release Animation Sequence
    // Phase 1: Press In (controlled by isTearing=true)
    
    // Phase 2: Release (controlled by isTearing=false)
    setTimeout(() => {
        setIsTearing(false);
    }, 600); // 600ms press duration

    // Phase 3: Navigate (after release animation completes)
    setTimeout(() => {
        setReserveStage('form');
    }, 1100); // 600ms press + 500ms release duration
  };

  const handleGoToCount = () => {
    setReserveStage('countSelection');
  };

  const handleCheckBeforeConfirm = () => {
    setReserveStage('confirm');
  };

  const handleFinalSubmit = () => {
    setIsSubmitting(true);
    
    // Payload separated by name and phoneSuffix (Updated Key)
    const payload = {
      name: formData.name, 
      phoneSuffix: formData.phone, // KEY CHANGED: phone -> phoneSuffix
      category: formData.referral, 
      count: formData.count, 
      amount: formData.count * TICKET_PRICE, 
      isModified: isEditing ? "수정" : "" 
    };

    fetch(scriptUrl, { 
      method: 'POST', 
      body: JSON.stringify(payload) 
    })
    .then(response => response.json())
    .then(data => {
      // Check for duplicate result from server
      if (data.result === 'duplicate') {
        // CHANGED: Instead of alert, show duplicateError stage
        setReserveStage('duplicateError');
      } else {
        // Reset copy enforcement states
        setHasCopied(false);
        setShowCopyWarning(false);
        
        // Proceed to success (Account Check) only if successful
        setReserveStage('success');
      }
    })
    .catch(() => { alert("전송 오류가 발생했습니다."); })
    .finally(() => setIsSubmitting(false));
  };

  const handleLookup = () => {
    if (!lookupData.name || lookupData.phone.length !== 4) {
      alert("정확한 성함과 뒷번호 4자리를 입력해주세요.");
      return;
    }
    // Go to loading screen first
    setReserveStage('checkLoading');
  };

  // Back button handler
  const handleBack = () => {
      if (reserveStage === 'countSelection') {
          setReserveStage('form');
      } else {
          setReserveStage('intro');
      }
  };

  return (
    <div className="w-full py-24 px-6 md:px-12 lg:px-24 relative z-10 pointer-events-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Card 1: Ticket Reservation / Lookup */}
        <div id="reserve-card" className="order-1 md:order-2 group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-[40px] p-10 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[580px] flex flex-col shadow-xl">
          
          {/* Header Section */}
          <div className="relative z-10 mb-4 flex justify-between items-start min-h-[48px]">
            <div className="flex-1 pr-4">
                <h3 className="text-2xl font-bold text-[#1A1A1A] mb-1">
                    {reserveStage === 'intro' ? '티켓 예매' : 
                     reserveStage === 'form' ? '정보 입력' :
                     reserveStage === 'countSelection' ? '예매 매수 선택' :
                     reserveStage === 'confirm' ? '최종 정보 확인' :
                     reserveStage === 'success' ? '접수 완료' :
                     (reserveStage === 'finalGuide' || reserveStage === 'duplicateError') ? '안내사항' :
                     reserveStage === 'lookup' ? '예매 조회' : 
                     reserveStage === 'checkLoading' ? '조회 중' : '티켓 현황'}
                </h3>
                <p className={`text-sm font-medium transition-colors duration-300 ${reserveStage === 'success' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {reserveStage === 'intro' ? '2026.02.14 SAT | 적옥춘 VOL.2' :
                     reserveStage === 'form' ? '정확한 한글 성함과 번호 4자리를 입력해주세요.' :
                     reserveStage === 'countSelection' ? '예매하실 티켓 수량을 선택해주세요.' :
                     reserveStage === 'confirm' ? '정보 수정이 불가합니다.' :
                     reserveStage === 'success' ? '계좌이체 이후 안내사항 숙지를 눌러주세요' :
                     (reserveStage === 'finalGuide' || reserveStage === 'duplicateError') ? '반드시 아래 내용을 확인해주세요.' :
                     reserveStage === 'lookup' ? '신청하신 성함과 연락처를 입력해주세요.' :
                     reserveStage === 'checkLoading' ? '입금 내역을 대조하고 있습니다.' :
                     (reserveStage === 'result' && lookupResult?.status === 'notFound') ? '조회 결과 정보 없음.' :
                     (reserveStage === 'result' && lookupResult?.status === 'pending') ? '현재 확인중 입니다.' :
                     '본 화면을 캡쳐해 주세요.'}
                </p>
            </div>
            
            {(reserveStage === 'form' || reserveStage === 'countSelection' || reserveStage === 'lookup' || reserveStage === 'result') && (
                <button 
                  onClick={handleBack}
                  className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
                >
                  <ArrowLeft className="w-5 h-5 text-[#1A1A1A]" />
                </button>
            )}
          </div>

          {/* Intro Screen */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'intro' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             
             {/* Ticket Visual */}
             <div className="flex-1 flex items-center justify-center w-full">
                <img 
                    src="https://i.postimg.cc/tTKMPmJ2/Gemini-Generated-Image-g0sjmqg0sjmqg0sj-removebg-preview.png"
                    alt="Ticket Visual"
                    onClick={handleStartTicket}
                    className={`
                        w-full max-w-[300px] md:max-w-[380px] object-contain drop-shadow-lg cursor-pointer
                        transition-all duration-500 ease-in-out select-none
                        ${isTearing ? 'scale-90 opacity-80' : 'animate-float-slow hover:scale-105'}
                    `}
                />
             </div>

             {/* Action Buttons */}
             <div className="mt-8 w-full space-y-3">
                <button 
                    onClick={() => setReserveStage('lookup')}
                    className="w-full py-4 bg-white text-[#1A1A1A] border border-[#1A1A1A]/10 text-sm font-bold rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
                >
                    티켓 발급받기
                </button>
                <button 
                    onClick={handleStartTicket}
                    className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all flex items-center justify-center gap-2 shadow-lg active:scale-[0.98]"
                >
                    예매 시작하기
                </button>
             </div>

          </div>

          {/* Form Screen (Info Input) */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'form' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none translate-x-10'}`}>
             <div className="flex flex-col gap-5 flex-1 overflow-y-auto custom-scrollbar pr-1 pb-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-[#1A1A1A]/60 flex items-center gap-2"><User className="w-4 h-4" /> 입금자 성함</label>
                    <input type="text" placeholder="한글 성함 입력" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} className={`w-full bg-white/80 border ${formData.name && !isNameValid ? 'border-red-400' : 'border-black/10'} rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all`} />
                    {formData.name && !isNameValid && (
                        <p className="text-xs text-red-500 font-medium pl-1 mt-1">숫자 및 특수기호는 불가합니다</p>
                    )}
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-[#1A1A1A]/60 flex items-center gap-2"><Phone className="w-4 h-4" /> 연락처 뒷번호 (4자리)</label>
                    <input type="tel" maxLength={4} placeholder="1234" value={formData.phone} onChange={(e) => handleInputChange('phone', e.target.value.replace(/[^0-9]/g, ''))} className="w-full bg-white/80 border border-black/10 rounded-2xl px-5 py-4 text-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-black/5" />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-[#1A1A1A]/60 flex items-center gap-2"><Users className="w-4 h-4" /> 누구의 지인인가요?</label>
                    <div className="relative">
                        <select value={formData.referral} onChange={(e) => handleInputChange('referral', e.target.value)} className="w-full bg-white/80 border border-black/10 rounded-2xl px-5 py-4 text-sm appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-black/5">
                            <option value="" disabled>멤버를 선택하세요</option>
                            {MEMBERS.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                        <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                </div>
             </div>
             <div className="mt-8 w-full">
                <button 
                    disabled={!isFormValid || isSubmitting} 
                    onClick={handleGoToCount} 
                    className={`w-full py-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg ${isFormValid && !isSubmitting ? 'bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/90 active:scale-[0.98]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                >
                   다음단계
                </button>
             </div>
          </div>

          {/* Count Selection Screen (Intermediate Stage) */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'countSelection' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none translate-x-10'}`}>
             <div className="flex flex-col gap-5 flex-1 justify-center">
                <div className="space-y-4">
                    <label className="text-sm font-bold text-[#1A1A1A]/60 flex items-center justify-center gap-2"><Ticket className="w-5 h-5" /> 예매 매수</label>
                    <div className="flex items-center justify-center gap-10 py-4">
                        <button onClick={() => handleInputChange('count', Math.max(1, formData.count - 1))} className="text-4xl font-light text-[#1A1A1A] hover:opacity-50 transition-opacity w-12 h-12 flex items-center justify-center">-</button>
                        <span className="font-black text-[#1A1A1A] text-5xl">{formData.count}매</span>
                        <button onClick={() => handleInputChange('count', Math.min(10, formData.count + 1))} className="text-4xl font-light text-[#1A1A1A] hover:opacity-50 transition-opacity w-12 h-12 flex items-center justify-center">+</button>
                    </div>
                    <div className="text-center">
                         <p className="text-lg font-bold text-[#1A1A1A]/60 mt-4">
                            총 결제 금액: {(formData.count * TICKET_PRICE).toLocaleString()}원
                         </p>
                    </div>
                </div>
             </div>
             <div className="mt-8 w-full">
                <button 
                    onClick={handleCheckBeforeConfirm} 
                    className={`w-full py-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/90 active:scale-[0.98]`}
                >
                   {isSubmitting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <>정보 확인하기 <ChevronRight className="w-4 h-4" /></>
                    )}
                </button>
             </div>
          </div>

          {/* Confirm Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'confirm' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col justify-center overflow-y-auto custom-scrollbar">
                <div className="text-center space-y-2 mb-8">
                    <h4 className="text-xl font-bold text-[#1A1A1A]">입력하신 정보가 맞습니까?</h4>
                    <p className="text-sm text-[#C85E53] font-medium leading-relaxed">관리자 승인 후에는 정보 수정이 불가합니다.</p>
                </div>
                <div className="bg-white/40 backdrop-blur-md border border-black/5 rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between border-b border-black/5 pb-2">
                        <span className="text-xs text-gray-400">성함 / 뒷번호</span>
                        <span className="text-sm font-bold">{formData.name} / {formData.phone}</span>
                    </div>
                    <div className="flex justify-between border-b border-black/5 pb-2">
                        <span className="text-xs text-gray-400">지인 (카테고리)</span>
                        <span className="text-sm font-bold">{formData.referral}</span>
                    </div>
                    <div className="flex justify-between border-b border-black/5 pb-2">
                        <span className="text-xs text-gray-400">예매 수량</span>
                        <span className="text-sm font-bold">{formData.count}매</span>
                    </div>
                    <div className="flex justify-between pt-2">
                        <span className="text-xs text-gray-400">최종 결제 금액</span>
                        <span className="text-lg font-bold text-[#C85E53]">{ (formData.count * TICKET_PRICE).toLocaleString() }원</span>
                    </div>
                </div>
             </div>
             <div className="mt-8 w-full flex gap-3">
                <button 
                  onClick={() => !isSubmitting && setReserveStage('form')} 
                  disabled={isSubmitting}
                  className="flex-1 py-4 bg-white border border-black/10 text-sm font-bold rounded-xl active:scale-[0.98] transition-all disabled:opacity-50 hover:bg-gray-50"
                >
                  수정
                </button>
                <button 
                  onClick={handleFinalSubmit} 
                  disabled={isSubmitting} 
                  className={`flex-1 py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl flex items-center justify-center active:scale-[0.98] transition-all relative overflow-hidden shadow-lg hover:bg-[#1A1A1A]/90 ${!isSubmitting ? 'gap-2' : ''}`}
                >
                    {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      '제출'
                    )}
                </button>
             </div>
          </div>

          {/* Success Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'success' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col justify-center overflow-y-auto custom-scrollbar">
                <div className="flex flex-col items-center py-4">
                    <h2 className="text-2xl font-bold text-[#1A1A1A] mb-1">{(formData.count * TICKET_PRICE).toLocaleString()}원</h2>
                    <p className="text-sm text-gray-500 font-medium">1매 10,000원 × {formData.count}매</p>
                </div>
                <div className="w-full border-t border-black/5 my-2"></div>
                <div className="flex flex-col items-center text-center py-5">
                    <p className="text-sm font-bold text-[#1A1A1A] mb-2">보내시는 분 성함 확인!</p>
                    <p className="text-xl font-bold text-[#C85E53] mb-2">"{formData.name}{formData.phone}"</p>
                    <p className="text-[11px] text-gray-400 font-medium">* 위 문구와 다를 시 입금 확인이 지연될 수 있습니다.</p>
                </div>
                <div className="w-full border-t border-black/5 my-2"></div>
                <div className="flex items-center justify-between py-4 px-2">
                    <div className="space-y-1">
                        <span className="bg-[#FAE100] text-[#3B1E1E] text-[10px] font-bold px-1.5 py-0.5 rounded inline-block">국민은행</span>
                        <p className="text-xl font-bold font-mono text-[#1A1A1A] tracking-tighter mt-1">94290201329062</p>
                        <p className="text-xs text-gray-400 font-medium">예금주: 안성준</p>
                    </div>
                    <button 
                        onClick={() => { 
                            navigator.clipboard.writeText("94290201329062"); 
                            setIsCopied(true);
                            // Set hasCopied to true and hide warning
                            setHasCopied(true);
                            setShowCopyWarning(false);
                            setTimeout(() => setIsCopied(false), 2000); 
                        }}
                        className="w-12 h-12 rounded-full bg-white/40 backdrop-blur-md border border-black/5 shadow-lg flex items-center justify-center hover:bg-white/60 transition-all active:scale-95 group/copy"
                    >
                        {isCopied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5 text-gray-400 group-hover/copy:text-black/60" />}
                    </button>
                </div>
             </div>
             <div className="mt-4 w-full">
                {showCopyWarning && (
                     <p className="text-center text-xs text-[#C85E53] font-bold mb-2 animate-pulse">
                        계좌번호 복사버튼을 먼저 눌러주세요
                     </p>
                )}
                <button onClick={() => {
                    if (hasCopied) {
                        setReserveStage('finalGuide');
                    } else {
                        setShowCopyWarning(true);
                    }
                }} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all shadow-lg active:scale-[0.98]">
                    안내사항 숙지
                </button>
             </div>
          </div>

          {/* Final Guide Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'finalGuide' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col justify-center items-center text-center overflow-y-auto custom-scrollbar">
                
                {/* Image Replaces Bank Box */}
                <div className="w-full flex justify-center mb-6">
                    <img 
                        src="https://i.postimg.cc/fTJ0pX42/Gemini-Generated-Image-65evuh65evuh65ev-removebg-preview.png"
                        alt="Confirmation"
                        className="w-40 h-40 object-contain drop-shadow-sm"
                    />
                </div>

                <div className="space-y-6">
                    <h3 className="text-xl font-bold text-[#1A1A1A]">계좌 입금이 완료되었나요?</h3>
                    <p className="text-sm text-[#1A1A1A]/70 font-medium leading-relaxed">
                        ※ 입금 이후 티켓 발급하기를 클릭하여<br/>
                        당일에 확인 가능한 모바일 티켓을 발급해주세요
                    </p>
                </div>

             </div>
             <div className="mt-8 w-full">
                <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all shadow-lg active:scale-[0.98]">
                    처음으로 돌아가기
                </button>
             </div>
          </div>

          {/* Duplicate Error Stage - UPDATED LAYOUT */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'duplicateError' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col items-center justify-center text-center overflow-y-auto custom-scrollbar">
                
                {/* Image */}
                <div className="w-full flex justify-center mb-8 shrink-0">
                    <img 
                        src="https://i.postimg.cc/wMtTfXtc/Gemini-Generated-Image-hzepojhzepojhzep-removebg-preview.png"
                        alt="Notice"
                        className="w-32 h-32 object-contain drop-shadow-sm"
                    />
                </div>

                {/* User Info */}
                <div className="w-full mb-8 space-y-2 shrink-0">
                     <p className="text-xs text-gray-400 font-medium mb-1">입력하신 정보</p>
                     <p className="text-lg font-bold text-[#1A1A1A]">{formData.name} / {formData.phone} / {formData.count}매</p>
                </div>

                {/* Divider */}
                <div className="w-full border-t border-black/5 mb-8 shrink-0"></div>

                {/* Error Message */}
                <div className="w-full shrink-0">
                    <p className="text-sm text-[#C85E53] font-bold leading-relaxed whitespace-pre-wrap">
                        이미 입력된 정보입니다.<br/>
                        수정이 필요하다면<br/>
                        010-4237-9528 로 문자주세요.
                    </p>
                </div>

             </div>
             <div className="mt-8 w-full shrink-0">
                <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all shadow-lg active:scale-[0.98]">
                    처음으로 돌아가기
                </button>
             </div>
          </div>

          {/* Lookup Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'lookup' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none translate-x-10'}`}>
             <div className="flex-1 flex flex-col justify-center gap-6">
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#1A1A1A]/70">예매자 성함</label>
                        <input type="text" placeholder="홍길동" value={lookupData.name} onChange={(e) => setLookupData(prev => ({...prev, name: e.target.value}))} className={`w-full bg-white/80 border rounded-xl px-4 py-4 text-sm focus:outline-none ${lookupData.name && !isLookupNameValid ? 'border-red-400' : 'border-black/10'}`} />
                        {lookupData.name && !isLookupNameValid && (
                             <p className="text-xs text-red-500 font-medium pl-1 mt-1">숫자 및 특수기호는 불가합니다</p>
                        )}
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#1A1A1A]/70">연락처 뒷번호 4자리</label>
                        <input type="tel" maxLength={4} placeholder="1234" value={lookupData.phone} onChange={(e) => setLookupData(prev => ({...prev, phone: e.target.value.replace(/[^0-9]/g, '')}))} className="w-full bg-white/80 border border-black/10 rounded-xl px-4 py-4 text-sm tracking-widest focus:outline-none" />
                    </div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 flex gap-3">
                    <AlertCircle className="w-5 h-5 text-gray-400 shrink-0" />
                    <p className="text-[11px] text-gray-500 leading-relaxed">입금 확인은 수동으로 진행되며, 입금 후 최대 24시간이 소요될 수 있습니다.</p>
                </div>
             </div>
             <div className="mt-8 w-full">
                <button onClick={handleLookup} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 hover:bg-[#1A1A1A]/90 active:scale-[0.98]">
                    정보 확인하기 <ChevronRight className="w-4 h-4" />
                </button>
             </div>
          </div>

          {/* Loading Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'checkLoading' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex flex-col items-center justify-center gap-10">
                <div className="flex flex-col items-center gap-2">
                     <p className="text-[10px] text-[#1A1A1A]/60 font-bold tracking-[0.2em] uppercase">2026.02.14 SAT | 적옥춘 VOL.2</p>
                     <h3 className="text-2xl font-black text-[#1A1A1A]">{lookupData.name} {lookupData.phone}</h3>
                </div>
                
                <div className="relative">
                    <Loader2 className="w-12 h-12 text-[#1A1A1A] animate-spin" />
                </div>

                <div className="bg-gray-50 px-6 py-3 rounded-full">
                    <p className="text-xs font-bold text-gray-500 animate-pulse">데이터를 검색 중입니다</p>
                </div>
             </div>
          </div>

          {/* Result Stage */}
          <div className={`absolute inset-0 top-32 px-10 pb-10 flex flex-col transition-all duration-500 ${reserveStage === 'result' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             {/* ADDED: overflow-y-auto to allow scrolling on small screens if content overflows, preventing button cut-off */}
             <div className="flex-1 flex flex-col items-center justify-center gap-2 overflow-y-auto custom-scrollbar">
                {lookupResult?.status === 'success' ? (
                    <>
                        <div className="w-full flex justify-center mb-1 shrink-0">
                            <img 
                                src="https://i.postimg.cc/bNxns0z7/Gemini-Generated-Image-mkkkzcmkkkzcmkkk-removebg-preview.png"
                                alt="Ticket Visual"
                                className="w-60 h-60 object-contain drop-shadow-xl"
                            />
                        </div>
                        
                        <div className="flex flex-col items-center gap-1 shrink-0 mb-2">
                             <h4 className="text-sm font-bold tracking-widest text-[#1A1A1A]/60 uppercase">
                                2026.02.14 SAT | 적옥춘 VOL.2
                            </h4>
                            <h4 className="text-sm font-bold tracking-widest text-[#1A1A1A]/60 uppercase flex gap-3">
                                <span>{lookupResult.name}</span>
                                <span>{lookupResult.phone}</span>
                                <span>{lookupResult.count}매</span>
                            </h4>
                        </div>
                        
                        <div className="text-center shrink-0">
                            <p className="text-xs text-gray-400 font-medium bg-gray-50 px-4 py-2 rounded-full">
                                본 페이지를 캡쳐하여 당일 현장 관계자에게 보여주세요
                            </p>
                        </div>
                    </>
                ) : lookupResult?.status === 'notFound' ? (
                    <div className="flex flex-col items-center gap-6 py-10 text-center">
                        <div className="w-48 h-48 flex items-center justify-center">
                            <img 
                                src="https://i.postimg.cc/v8VMCrtd/Gemini-Generated-Image-93rup593rup593ru-removebg-preview.png" 
                                alt="Not Found" 
                                className="w-full h-full object-contain" 
                            />
                        </div>
                        <div className="space-y-1">
                            <h4 className="text-xl font-bold text-[#1A1A1A]">정보 없음</h4>
                            <p className="text-sm text-gray-500">입력 정보를 다시 확인해주세요.</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-6 py-10 text-center">
                        <div className="w-48 h-48 flex items-center justify-center">
                            <img 
                                src="https://i.postimg.cc/k5Yfmhdg/Gemini-Generated-Image-o0ev9uo0ev9uo0ev-removebg-preview.png" 
                                alt="Pending Verification" 
                                className="w-full h-full object-contain" 
                            />
                        </div>
                        <div className="space-y-1">
                            <h4 className="text-xl font-bold text-[#1A1A1A]">입금 확인 중입니다</h4>
                            <p className="text-sm text-gray-500">입금 내역을 확인하고 있습니다. <br/>조금만 더 기다려 주세요!</p>
                        </div>
                    </div>
                )}
             </div>
             <div className="mt-3 w-full shrink-0">
                <button onClick={() => setReserveStage('intro')} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all shadow-lg active:scale-[0.98]">
                    닫기
                </button>
             </div>
          </div>
        </div>

        {/* Location Card */}
        <div id="location-card" className="order-2 md:order-1 group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-[40px] p-10 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[500px] grid grid-cols-1 grid-rows-1 shadow-xl">
          {/* Map View */}
          <div className={`col-start-1 row-start-1 flex flex-col h-full w-full transition-all duration-500 ease-in-out ${showParking ? 'opacity-0 -translate-x-10 pointer-events-none' : 'opacity-100 translate-x-0 z-10'}`}>
              <div className="relative z-10 shrink-0">
                <h3 className="text-xl font-bold text-[#1A1A1A] mb-4">찾아오시는 길 - 펄스 라이브홀</h3>
                <p className="text-sm text-[#1A1A1A]/80 leading-relaxed w-full font-medium whitespace-pre-wrap">
                  {`도로명 주소 : 서울특별시 서초구 주흥길 12 B1\n지번 주소 : 서울특별시 서초구 반포동 741 B1\n강남 교보타워 사거리 인근,\n9호선 신논현역 1번출구 도보 350m`}
                </p>
              </div>
              <div className="flex-1 w-full mt-6 mb-6 rounded-3xl overflow-hidden relative border border-black/5 bg-gray-100 shadow-inner min-h-[200px]">
                 <iframe width="100%" height="100%" frameBorder="0" title="Location Map" scrolling="no" src="https://maps.google.com/maps?q=서울특별시+서초구+주흥길+12&hl=ko&z=16&output=embed" className="w-full h-full opacity-90 transition-all duration-500 grayscale-[20%] hover:grayscale-0" />
              </div>
              <div className="w-full shrink-0">
                  <button 
                      onClick={() => setShowParking(true)}
                      className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all flex items-center justify-center gap-2 shadow-lg active:scale-[0.98]"
                  >
                      주차 위치 확인하기
                  </button>
              </div>
          </div>

          {/* Parking View */}
          <div className={`col-start-1 row-start-1 flex flex-col h-full w-full transition-all duration-500 ease-in-out ${showParking ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-10 pointer-events-none'}`}>
              <div className="flex items-center justify-between mb-6 shrink-0">
                  <h3 className="text-xl font-bold text-[#1A1A1A]">공영 주차장 안내</h3>
                  <button 
                      onClick={() => setShowParking(false)}
                      className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
                  >
                      <ArrowLeft className="w-5 h-5 text-[#1A1A1A]" />
                  </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
                   {/* Parking Item 1 */}
                   <div className="bg-white/60 border border-black/5 rounded-2xl p-5">
                       <h4 className="font-bold text-[#1A1A1A] text-lg mb-1">1. 언구비 공영 주차장</h4>
                       <p className="text-xs text-[#C85E53] font-bold mb-3">공연장과 20M 거리</p>
                       <div className="space-y-1 text-sm text-[#1A1A1A]/80">
                          <p>강남대로83길 55</p>
                          <div className="flex gap-3 font-medium text-gray-500 mt-2 text-xs">
                              <span>60분 2,000원</span>
                              <div className="w-px h-3 bg-gray-300"></div>
                              <span>120분 4,000원</span>
                          </div>
                       </div>
                   </div>

                   {/* Parking Item 2 */}
                   <div className="bg-white/60 border border-black/5 rounded-2xl p-5">
                       <h4 className="font-bold text-[#1A1A1A] text-lg mb-1">2. 방음언덕형 공영 주차장</h4>
                       <p className="text-xs text-[#C85E53] font-bold mb-3">공연장과 150M 거리</p>
                       <div className="space-y-1 text-sm text-[#1A1A1A]/80">
                          <p>주흥3길 34</p>
                          <div className="flex gap-3 font-medium text-gray-500 mt-2 text-xs">
                              <span>60분 2,000원</span>
                              <div className="w-px h-3 bg-gray-300"></div>
                              <span>120분 4,000원</span>
                          </div>
                       </div>
                   </div>
              </div>
              
              <div className="mt-6 w-full shrink-0">
                   <button onClick={() => setShowParking(false)} className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold rounded-xl hover:bg-[#1A1A1A]/90 transition-all shadow-lg active:scale-[0.98]">
                      돌아가기
                   </button>
              </div>
          </div>
        </div>

        {/* Members Card - UPDATED ANIMATION */}
        <div id="members-card" className="order-3 group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-[40px] p-10 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[500px] flex flex-col shadow-xl">
          <div className="relative z-10 mb-8">
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-6">밴드 구성원</h3>
            <div className="space-y-2 text-sm text-[#1A1A1A]/80 font-medium leading-relaxed">
              <p>보컬 - 강정은,고예은,공지윤,김선우,이정대,이혁준,최영훈</p>
              <p>드럼 - 박이다,안성준,윤태훈,한지성</p>
              <p>기타 - 류보현,안성준</p>
              <p>건반 - 안소희,이주영</p>
              <p>베이스 - 강정구,이서린</p>
            </div>
          </div>
          
          <div className="flex-1 flex items-center justify-center select-none relative w-full">
              <div className="relative w-full h-full max-h-[280px] flex items-center justify-center">
                  <img 
                      src="https://i.postimg.cc/pLYdHxfQ/Gemini-Generated-Image-2q1dz22q1dz22q1d-removebg-preview.png" 
                      alt="Band Illustration" 
                      className="relative z-10 w-full h-full object-contain drop-shadow-sm opacity-90 animate-float-slow"
                  />
                  {/* Shadow */}
                  <div className="absolute -bottom-2 w-[60%] h-6 bg-black/15 blur-xl rounded-[100%] z-0"></div>
              </div>
          </div>
        </div>

        {/* Playlist Card - UPDATED COLOR & ANIMATION */}
        <div id="playlist-card" className="order-4 group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-[40px] p-10 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[500px] flex flex-col shadow-xl">
          <div className="relative z-10 w-full mb-10">
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-8">플레이 리스트</h3>
            <div className="flex flex-col gap-8 text-sm text-[#1A1A1A]/80 font-medium leading-relaxed">
              <div>
                <span className="text-[#1A1A1A] font-black text-lg block mb-2">SET.1</span>
                <p>등대</p>
                <p>FIND ME!</p>
              </div>
              <div>
                <span className="text-[#1A1A1A] font-black text-lg block mb-2">SET.2</span>
                <p>BOULEVARD OF BROKEN DREAMS</p>
                <p>VALERIE</p>
                <p>DON'T LOOK BACK IN ANGER</p>
                <p>타잔</p>
              </div>
              <div>
                <span className="text-[#1A1A1A] font-black text-lg block mb-2">SET.3</span>
                <p>시퍼런 봄</p>
                <p>꽃에 망령</p>
                <p>계속 웃을 순 없어!</p>
                <p>숙명</p>
              </div>
              <div>
                <span className="text-[#1A1A1A] font-black text-lg block mb-2">SET.4</span>
                <p>불꽃놀이</p>
                <p>ㅈㅣㅂ</p>
                <p>DROWNING</p>
                <p>항해</p>
              </div>
            </div>
          </div>
          
          {/* PLAYER WIDGET AREA - REPLACED WITH IMAGE */}
          <div className="flex-1 flex items-center justify-center select-none relative w-full">
              <img 
                  src="https://i.postimg.cc/sXR1Wcp6/Gemini-Generated-Image-4pkv444pkv444pkv-removebg-preview.png" 
                  alt="Playlist Illustration" 
                  className="w-full h-full object-contain max-h-[280px] drop-shadow-sm opacity-90 animate-float-slow"
              />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Features;