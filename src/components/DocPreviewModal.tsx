import React, { useState } from 'react';
import { X, FileText, Download, CheckCircle, ZoomIn, ZoomOut, Check, PenTool, ShieldCheck, RefreshCw } from 'lucide-react';
import { Document } from '../types';

interface DocPreviewModalProps {
  document: Document;
  onClose: () => void;
  onSign: (documentId: string, signerName: string) => Promise<void>;
}

export function DocPreviewModal({ document: doc, onClose, onSign }: DocPreviewModalProps) {
  const [zoom, setZoom] = useState<number>(100);
  const [signerName, setSignerName] = useState<string>('Ananya Sharma');
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const [signatureStyle, setSignatureStyle] = useState<'cursive' | 'modern' | 'formal'>('cursive');
  const [isSigned, setIsSigned] = useState<boolean>(doc.version > 1);
  const [signingSuccess, setSigningSuccess] = useState<boolean>(false);

  const handleSignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signerName.trim()) return;

    setIsSigning(true);
    // Simulate real-time cryptographic signing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    await onSign(doc.id, signerName);
    setIsSigning(false);
    setIsSigned(true);
    setSigningSuccess(true);
    setTimeout(() => {
      setSigningSuccess(false);
    }, 4000);
  };

  // Pre-generate professional-looking mock legal content depending on document type
  const renderDocumentContent = () => {
    const dateStr = new Date(doc.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric'
    });

    switch (doc.type) {
      case 'Sale Agreement':
        return (
          <div className="space-y-6 text-slate-800 text-xs leading-relaxed font-sans">
            <div className="text-center space-y-1 pb-4 border-b border-slate-300">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">DEED OF SALE & TRANSFER AGREEMENT</h3>
              <p className="text-[10px] text-slate-500 font-mono">DOCUMENT ID: {doc.id.toUpperCase()} // STATE REGISTER: MH-40291</p>
            </div>

            <p className="font-semibold">
              THIS DEED OF SALE is executed on this <span className="underline">{dateStr}</span> by and between the parties:
            </p>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <p>
                <strong className="text-slate-900">THE VENDOR:</strong> Real Estate Agency / Brokerage on behalf of local owners, hereinafter referred to as the FIRST PARTY.
              </p>
              <p>
                <strong className="text-slate-900">THE PURCHASER:</strong> <span className="font-semibold">{doc.customerName || 'Siddharth Mehta'}</span>, hereinafter referred to as the SECOND PARTY.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wide text-[10px]">1. SUBJECT OF SALE</h4>
              <p>
                The FIRST PARTY hereby sells, transfers, and conveys to the SECOND PARTY all rights and titles to the residential property known as <strong className="text-slate-900">{doc.propertyName || 'Imperial Blue Reside 3BHK'}</strong>, situated at the address verified on record, with total area measuring approximately <strong className="text-slate-900">1,850 Sq Ft</strong>.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wide text-[10px]">2. CONSIDERATION AND PAYMENT</h4>
              <p>
                The total agreed consideration for the scheduled asset is evaluated at <strong className="text-slate-900">₹1,85,00,000/- (Rupees One Crore Eighty Five Lakhs Only)</strong>. The SECOND PARTY has cleared the booking advance of ₹10,00,000/-. Balance payment is scheduled via escrow channels under RERA timelines.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wide text-[10px]">3. COVENANTS OF TITLE</h4>
              <p>
                The FIRST PARTY covenants that the property is free from all encumbrances, liens, charges, or litigation. Any previous tax dues or utilities up to the date of possession are fully indemnified by the Vendor.
              </p>
            </div>

            <div className="space-y-3 pt-6">
              <p className="italic text-slate-500 text-[11px]">In witness whereof, both parties have set their hands and signatures electronic-cryptographically on the date and year mentioned above.</p>
            </div>
          </div>
        );

      case 'Customer KYC':
        return (
          <div className="space-y-6 text-slate-800 text-xs leading-relaxed font-sans">
            <div className="text-center space-y-1 pb-4 border-b border-slate-300">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">KNOW YOUR CUSTOMER (KYC) VERIFICATION REPORT</h3>
              <p className="text-[10px] text-slate-500 font-mono">COMPLIANCE CODE: KYC-REG-094 / STATE: ACTIVE</p>
            </div>

            <p className="font-semibold text-green-700 bg-green-50 border border-green-200 rounded-md p-2.5 text-center flex items-center justify-center gap-1.5 font-mono">
              <ShieldCheck className="w-4 h-4 text-green-600" /> GOVERNMENT COMPLIANT & VERIFIED RECORD
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Applicant Name</span>
                <p className="font-bold text-slate-900">{doc.customerName || 'Kavitha Reddy'}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Verification Type</span>
                <p className="font-bold text-slate-900">Identity & PAN Card Hash</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Verified Date</span>
                <p className="font-bold text-slate-900">{dateStr}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Assigned Auditor</span>
                <p className="font-bold text-slate-900">{doc.uploadedByName || 'Ananya Sharma'}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wide text-[10px]">VERIFICATION LOGS</h4>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-600">
                <li>PAN Card database matched with NSDL records (Status: MATCHED).</li>
                <li>Permanent address check matched with utilities ledger (Status: MATCHED).</li>
                <li>Mobile number OTP linked and electronically logged (Status: ACTIVE).</li>
              </ul>
            </div>
          </div>
        );

      case 'Receipt':
        return (
          <div className="space-y-6 text-slate-800 text-xs leading-relaxed font-sans">
            <div className="text-center space-y-1 pb-4 border-b border-slate-300">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">OFFICIAL TRANSACTION RECEIPT</h3>
              <p className="text-[10px] text-slate-500 font-mono">RECEIPT NO: REC-883920 / AGENCY ID: {doc.agencyId.toUpperCase()}</p>
            </div>

            <div className="border border-dashed border-slate-300 p-4 space-y-3 rounded-lg font-mono text-[11px] bg-amber-50/20 text-slate-700">
              <div className="flex justify-between font-bold text-slate-900 border-b border-slate-200 pb-2 mb-2">
                <span>ITEM DESCRIPTION</span>
                <span>AMOUNT</span>
              </div>
              <div className="flex justify-between">
                <span>Advance Booking: {doc.propertyName || 'Imperial Blue'}</span>
                <span>₹10,00,000.00</span>
              </div>
              <div className="flex justify-between">
                <span>Administrative processing fee</span>
                <span>₹12,500.00</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                <span>TOTAL PAID</span>
                <span>₹10,12,500.00</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-mono">Received From:</span>
                <span className="font-semibold text-slate-900">{doc.customerName || 'General Client'}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-mono">Transaction Date:</span>
                <span className="font-semibold text-slate-900">{dateStr}</span>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6 text-slate-800 text-xs leading-relaxed font-sans">
            <div className="text-center space-y-1 pb-4 border-b border-slate-300">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">REAL ESTATE SERVICE BINDING CONTRACT</h3>
              <p className="text-[10px] text-slate-500 font-mono">CONTRACT ID: {doc.id.toUpperCase()}</p>
            </div>

            <p>
              This binding agreement is entered into on <strong className="text-slate-900">{dateStr}</strong>, by and between the real estate brokerage and the associated client, <strong className="text-slate-900">{doc.customerName || 'General Client'}</strong>, hereinafter referred to as the CLIENT.
            </p>

            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wide text-[10px]">TERMS OF ENGAGEMENT</h4>
              <p>
                The AGENCY agrees to act as the legal representation in securing property acquisitions on behalf of the CLIENT. The CLIENT agrees to route all discussions, site visits, and purchase offers regarding selected properties through the designated agent assigned to them.
              </p>
              <p>
                This agreement shall remain active for a duration of 12 months or until successful closing of a subject property transaction, whichever is sooner.
              </p>
            </div>
          </div>
        );
    }
  };

  const getSignatureFontClass = () => {
    switch (signatureStyle) {
      case 'cursive':
        return 'font-serif italic text-2xl tracking-wide text-blue-800 font-medium';
      case 'modern':
        return 'font-sans tracking-widest uppercase font-semibold text-lg text-blue-900 border-b-2 border-dashed border-blue-400';
      case 'formal':
        return 'font-serif text-xl text-slate-900 font-bold tracking-tight';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadein">
      <div className="relative w-full max-w-5xl h-[85vh] bg-[#0b0f19] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Top Header Controls */}
        <div className="px-5 py-3.5 border-b border-slate-850 bg-slate-900/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-950/50 border border-cyan-500/20">
              <FileText className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2 line-clamp-1">
                {doc.name}
                {isSigned && (
                  <span className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-green-950/60 text-green-400 border border-green-500/20 font-bold uppercase">
                    Digitally Signed
                  </span>
                )}
              </h3>
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">
                {doc.type} • Version {doc.version}.0 • {(doc.size / 1000000).toFixed(1)} MB
              </p>
            </div>
          </div>

          {/* Zoom and actions */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-950/80 rounded-lg p-1 border border-slate-850">
              <button 
                onClick={() => setZoom(Math.max(60, zoom - 10))} 
                className="p-1 rounded text-slate-400 hover:text-white transition hover:bg-slate-900"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-slate-300 w-9 text-center">{zoom}%</span>
              <button 
                onClick={() => setZoom(Math.min(150, zoom + 10))} 
                className="p-1 rounded text-slate-400 hover:text-white transition hover:bg-slate-900"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-950 text-slate-400 hover:text-white transition border border-slate-850 hover:bg-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Area - Split Panel */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          
          {/* Left Thumbnails and Info Area */}
          <div className="w-full md:w-56 border-r border-slate-850 bg-slate-900/10 p-4 space-y-4 overflow-y-auto hidden md:block">
            <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 block">Document Pages</span>
            
            <div className="space-y-3">
              {/* Page 1 Thumbnail */}
              <div className="border-2 border-cyan-500 rounded-lg bg-white p-2 text-[6px] text-slate-400 h-28 relative shadow cursor-pointer select-none">
                <div className="absolute inset-0 bg-slate-50/50 flex items-center justify-center font-bold text-slate-800 text-[10px]">
                  PAGE 1
                </div>
                <div className="w-full h-1 bg-slate-200 rounded mb-1"></div>
                <div className="w-4/5 h-1 bg-slate-200 rounded mb-1"></div>
                <div className="w-2/3 h-1 bg-slate-200 rounded"></div>
              </div>
              <p className="text-center text-[10px] font-mono text-slate-400">Page 1 of 1</p>
            </div>

            {/* Document stats */}
            <div className="pt-4 border-t border-slate-850 space-y-2.5 text-[10px] font-mono text-slate-400">
              <div>
                <span className="text-slate-500 block">Uploaded By</span>
                <span className="text-slate-300 font-sans font-medium">{doc.uploadedByName || 'Ananya Sharma'}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Linked Customer</span>
                <span className="text-slate-300 font-sans font-medium">{doc.customerName || 'General Customer'}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Linked Listing</span>
                <span className="text-slate-300 font-sans font-medium">{doc.propertyName || 'Global Listing'}</span>
              </div>
            </div>
          </div>

          {/* Center PDF Canvas Viewport */}
          <div className="flex-1 bg-slate-950 overflow-auto p-6 flex justify-center items-start">
            <div 
              id="pdf-canvas"
              className="bg-white rounded-md shadow-2xl relative transition-all duration-200 text-slate-800 select-none overflow-hidden"
              style={{ 
                width: `${540 * (zoom / 100)}px`,
                minHeight: `${720 * (zoom / 100)}px`,
                transform: 'scale(1)',
                transformOrigin: 'top center',
                padding: `${32 * (zoom / 100)}px`
              }}
            >
              {/* Background Watermark */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none overflow-hidden rotate-45">
                <span className="text-slate-900 font-extrabold font-mono text-4xl uppercase tracking-widest">
                  PROPERTYPILOT SECURE DOCUMENT LOCKER
                </span>
              </div>

              {/* PDF Content */}
              <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left', width: '100%', height: '100%' }}>
                {renderDocumentContent()}

                {/* Digital Signature Render stamp */}
                {isSigned && (
                  <div className="mt-8 pt-4 border-t border-slate-300 flex items-center justify-between">
                    <div>
                      <p className="text-[8px] font-mono text-slate-400 uppercase tracking-wider">ELECTRONIC SIGNATURE</p>
                      <span className={getSignatureFontClass()}>
                        {signerName}
                      </span>
                    </div>
                    <div className="p-1.5 bg-green-50 border border-green-200 rounded text-right space-y-0.5 text-green-800">
                      <p className="text-[7px] font-mono uppercase font-bold flex items-center gap-0.5 justify-end">
                        <Check className="w-2.5 h-2.5 text-green-600 stroke-[3]" /> SECURELY VERIFIED
                      </p>
                      <p className="text-[6px] font-mono text-slate-500">HASH: SHA256-D7A9E11</p>
                      <p className="text-[6px] font-mono text-slate-500">TIMESTAMP: {new Date().toISOString().slice(0, 19).replace('T', ' ')}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Signature Management Panel */}
          <div className="w-full md:w-72 border-t md:border-t-0 md:border-l border-slate-850 bg-[#0e1423] p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                  <PenTool className="w-4 h-4 text-cyan-400" /> Digital Signature Desk
                </h4>
                <p className="text-[10px] text-slate-400">Authenticate deeds securely using RERA compliant digital signature overlays.</p>
              </div>

              {signingSuccess && (
                <div className="p-3 rounded-xl bg-green-950/40 border border-green-500/20 text-green-400 text-[10px] leading-relaxed space-y-1 animate-slideup">
                  <span className="font-bold uppercase flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-green-400" /> Document Signed!
                  </span>
                  <p>Electronic signature stamped, document version bumped to <strong>v{doc.version + 1}.0</strong>, and recorded in agency ledger.</p>
                </div>
              )}

              {/* Signing form */}
              {!isSigned ? (
                <form onSubmit={handleSignSubmit} className="space-y-3.5 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Signer Full Name</label>
                    <input
                      type="text"
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      placeholder="e.g. Ananya Sharma"
                      className="w-full px-3 py-1.5 text-xs text-white rounded-lg bg-slate-950 border border-slate-800 focus:outline-none focus:border-cyan-500 transition"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Signature Font Style</label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-850">
                      {[
                        { id: 'cursive', label: 'Cursive' },
                        { id: 'modern', label: 'Modern' },
                        { id: 'formal', label: 'Formal' }
                      ].map((style) => (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => setSignatureStyle(style.id as any)}
                          className={`py-1 rounded text-[10px] font-semibold transition ${
                            signatureStyle === style.id 
                              ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/20' 
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {style.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {signerName.trim() && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">Live Preview Stamp</span>
                      <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-center min-h-16 select-none relative overflow-hidden">
                        <span className={getSignatureFontClass()}>
                          {signerName}
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSigning || !signerName.trim()}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-800 disabled:text-slate-500 text-black text-xs font-bold transition shadow-lg shadow-cyan-500/10 cursor-pointer"
                  >
                    {isSigning ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Cryptographic Signing...
                      </>
                    ) : (
                      <>
                        <PenTool className="w-3.5 h-3.5 stroke-[2.5]" /> Sign Document Electronically
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-3 pt-2">
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-2.5 text-[11px] text-slate-400">
                    <div className="flex items-center gap-1.5 text-green-400 font-bold uppercase text-[10px]">
                      <Check className="w-4 h-4 stroke-[3]" /> SECURE SIGNATURE ACTIVE
                    </div>
                    <div>
                      <span className="text-slate-500 block font-mono text-[9px] uppercase">Signed By</span>
                      <span className="text-slate-200 font-bold">{signerName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-mono text-[9px] uppercase">Verification Hash</span>
                      <span className="text-slate-300 font-mono text-[10px]">SHA-256: 4C8A9F32BD6019A...</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-mono text-[9px] uppercase">RERA ID</span>
                      <span className="text-slate-300 font-mono">IN-MH-2026-9040A</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsSigned(false)}
                    className="w-full py-1.5 px-3 rounded-lg bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-white text-[10px] font-mono transition border border-slate-850"
                  >
                    Reset Electronic Signature
                  </button>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-850 space-y-2">
              <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>RERA & SSL COMPLIANT SECURE TRANSFER</span>
              </div>
              <p className="text-[9px] text-slate-500 leading-normal">
                PropertyPilot secure contracts utilize browser-based cryptographic tokens. Stamped signatures are legally binding under local Information Technology rules.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
