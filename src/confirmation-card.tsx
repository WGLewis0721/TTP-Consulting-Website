import { sitePath } from './paths';
import { useEffect, useState } from 'react';

type CardProps = {
  status: 'Sample booking' | 'Test booking' | 'Confirmed booking';
  dateId: string;
  time: string;
  timezone: string;
  duration: number;
};

const width = 1000;
const height = 575;
const navy = '#152A50';
const gold = '#D69528';
const serif = '"Playfair Display Variable", Georgia, serif';
const sans = '"DM Sans Variable", Arial, sans-serif';
const dateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

async function renderCard({status, dateId, time, timezone, duration}: CardProps) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Image export is unavailable.');

  const logo = new Image();
  logo.src = sitePath('/brand/monogram.svg');
  await Promise.allSettled([
    logo.decode(),
    document.fonts.load('600 64px ' + serif),
    document.fonts.load('600 34px ' + sans),
  ]);

  ctx.fillStyle = navy;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 348, width, height - 348);
  ctx.fillStyle = gold;
  ctx.fillRect(0, 348, width, 5);

  ctx.save();
  ctx.beginPath();
  ctx.rect(610, 0, 390, 348);
  ctx.clip();
  ctx.fillStyle = '#593B60';
  ctx.strokeStyle = gold;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(1170, -70, 485, 320, -.54, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  if (logo.naturalWidth) {
    const scale = Math.min(64 / logo.naturalWidth, 64 / logo.naturalHeight);
    ctx.drawImage(logo, 63, 44, logo.naturalWidth * scale, logo.naturalHeight * scale);
  }

  const label = (text: string, x: number, y: number, font: string, color: string) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y, width - x - 63);
  };
  label('TTP CONSULTING', logo.naturalWidth ? 144 : 63, 84, '600 25px ' + sans, '#FFFFFF');
  label(status.toUpperCase(), 63, 186, '700 23px ' + sans, '#F6C973');
  label('Your consultation', 63, 277, '600 64px ' + serif, '#FFFFFF');
  label(dateFormat.format(new Date(dateId + 'T00:00:00Z')), 63, 422, '600 37px ' + serif, navy);
  label(time + ' · ' + timezone + ' · ' + duration + ' minutes', 64, 472, '600 31px ' + sans, navy);
  label(status === 'Confirmed booking' ? 'See your calendar invitation for meeting details.' :
    status === 'Test booking' ? 'Calendar integration test.' : 'Sample only. No appointment was created.',
  64, 532, '400 23px ' + sans, '#593B60');

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image export is unavailable.')), 'image/png');
  });
}

export function ConfirmationCard({status, dateId, time, timezone, duration}: CardProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let url = '';
    renderCard({status, dateId, time, timezone, duration}).then(blob => {
      if (!active) return;
      url = URL.createObjectURL(blob);
      setImageUrl(url);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [status, dateId, time, timezone, duration]);

  if (failed) return <p role="status">The confirmation image is unavailable. Your appointment details are above.</p>;
  if (!imageUrl) return <p role="status">Preparing your confirmation image…</p>;
  const prefix = status === 'Confirmed booking' ? 'confirmation' : status === 'Test booking' ? 'test' : 'sample';
  return <div className="confirmation-graphic">
    <img src={imageUrl} alt="" width={width} height={height}/>
    <a className="button secondary" href={imageUrl} download={`ttp-consultation-${prefix}-${dateId}.png`}>
      Download confirmation image
    </a>
  </div>;
}
