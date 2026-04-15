import { Link } from 'react-router-dom';
import { MapPin, Github, Twitter, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <span className="font-black text-lg">Urban<span className="text-brand-400">Assist</span></span>
            </Link>
            <p className="text-white/40 text-sm leading-relaxed">
              Connecting communities with trusted local service professionals.
            </p>
            <div className="flex gap-3 mt-4">
              {[Github, Twitter, Instagram].map((Icon, i) => (
                <button key={i} className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4 text-white/50" />
                </button>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-sm text-white/80 mb-4 uppercase tracking-wider">Services</h4>
            <ul className="space-y-2">
              {['Plumbing', 'Electrical', 'Cleaning', 'Tutoring', 'Carpentry'].map(s => (
                <li key={s}>
                  <Link to={`/services?category=${s}`} className="text-sm text-white/40 hover:text-white/70 transition-colors">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-sm text-white/80 mb-4 uppercase tracking-wider">Company</h4>
            <ul className="space-y-2">
              {[['About', '/'], ['Blog', '/'], ['Careers', '/'], ['Contact', '/']].map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-white/40 hover:text-white/70 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm text-white/80 mb-4 uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2">
              {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(s => (
                <li key={s}>
                  <Link to="/" className="text-sm text-white/40 hover:text-white/70 transition-colors">{s}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-sm">© {new Date().getFullYear()} UrbanAssist. All rights reserved.</p>
          <p className="text-white/20 text-xs">Built with ❤️ for local communities</p>
        </div>
      </div>
    </footer>
  );
}
