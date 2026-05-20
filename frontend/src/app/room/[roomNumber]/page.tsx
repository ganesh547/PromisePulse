'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

const ROOM_DATA: Record<string, { token: string; guest: string; tier: string }> = {
  '1205': { token: 'GH-RM-1205-QR', guest: 'Rahul Sharma', tier: 'Gold' },
  '1108': { token: 'GH-RM-1108-QR', guest: 'Ananya Iyer', tier: 'Silver' },
  '1403': { token: 'GH-RM-1403-QR', guest: 'Vikram Patel', tier: 'Platinum' },
  '1002': { token: 'GH-RM-1002-QR', guest: 'Unoccupied', tier: '' },
};

export default function RoomQRPage() {
  const params = useParams();
  const roomNumber = params.roomNumber as string;
  const room = ROOM_DATA[roomNumber];
  const [qrUrl, setQrUrl] = useState('');
  const [guestPageUrl, setGuestPageUrl] = useState('');

  useEffect(() => {
    // Use the current browser host - works for both localhost and network IP
    const host = window.location.origin;
    const guestUrl = `${host}/guest/${room?.token || ''}`;
    setGuestPageUrl(guestUrl);
    const encoded = encodeURIComponent(guestUrl);
    setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encoded}&bgcolor=ffffff&color=0d1524`);
  }, [roomNumber, room]);

  if (!room) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-white">Room not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* QR Card */}
        <div className="bg-gradient-to-b from-navy-900 via-navy-900 to-navy-950 rounded-3xl overflow-hidden shadow-2xl">
          <div className="px-8 pt-10 pb-6 text-center">
            {/* Hotel Logo */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 border-2 border-gold-400/50 rounded-full flex items-center justify-center">
                <span className="text-gold-400 font-display font-bold text-xl">GH</span>
              </div>
            </div>
            <h1 className="text-white font-display font-semibold text-lg tracking-wider uppercase">
              Grand Horizon
            </h1>
            <p className="text-navy-300 text-xs tracking-[0.3em] uppercase mt-1">Hotel & Resort</p>

            {/* Room Number */}
            <div className="mt-8">
              <p className="text-navy-300 text-sm uppercase tracking-wider">Room</p>
              <p className="text-white text-7xl font-bold mt-1">{roomNumber}</p>
            </div>

            {/* Divider */}
            <div className="w-16 h-0.5 bg-gold-400/40 mx-auto mt-6 mb-6" />

            {/* Instructions */}
            <p className="text-navy-200 text-sm leading-relaxed">
              Scan to request service,<br />
              share feedback, or<br />
              raise a concern.
            </p>
          </div>

          {/* QR Code */}
          <div className="px-8 pb-8">
            <div className="bg-white rounded-2xl p-4 mx-auto w-fit shadow-lg">
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt={`QR Code for Room ${roomNumber}`}
                  width={200}
                  height={200}
                  className="block"
                />
              ) : (
                <div className="w-[200px] h-[200px] bg-gray-100 animate-pulse rounded" />
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 pb-6 text-center">
            <p className="text-gold-400/80 text-sm italic font-display">
              We&apos;re here to make<br />
              your stay exceptional.
            </p>
          </div>

          {/* Powered by */}
          <div className="px-8 pb-6 flex items-center justify-center gap-2 opacity-60">
            <img src="/promisepulse-logo.png" alt="PromisePulse" className="w-8 h-8 object-contain" />
            <span className="text-navy-300 text-[10px] tracking-wide">Powered by PromisePulse</span>
          </div>
        </div>

        {/* Demo Helper - Link to open directly */}
        <div className="mt-6 text-center">
          <p className="text-gray-400 text-xs mb-2">Demo: Open guest page directly</p>
          <a
            href={guestPageUrl}
            target="_blank"
            className="inline-block px-4 py-2 bg-white/10 text-white text-sm rounded-lg hover:bg-white/20 transition-colors"
          >
            Open Guest Page →
          </a>
          <p className="text-gray-500 text-xs mt-3 break-all px-4">{guestPageUrl}</p>
        </div>
      </div>
    </div>
  );
}
