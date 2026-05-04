import Link from 'next/link'
import { Plane, Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Plane className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">MJC Travels</span>
            </div>
            <p className="text-background/70 text-sm leading-relaxed">
              Discover the beauty of the Philippines with MJC Travels. 
              Your trusted partner for unforgettable island adventures.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-background/60 hover:text-background transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-background/60 hover:text-background transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-background/60 hover:text-background transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/properties" className="text-background/70 hover:text-background transition-colors">
                  Hotels & Resorts
                </Link>
              </li>
              <li>
                <Link href="/flights" className="text-background/70 hover:text-background transition-colors">
                  Flights
                </Link>
              </li>
              <li>
                <Link href="/destinations" className="text-background/70 hover:text-background transition-colors">
                  Destinations
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-background/70 hover:text-background transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/help" className="text-background/70 hover:text-background transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/cancellation" className="text-background/70 hover:text-background transition-colors">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-background/70 hover:text-background transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-background/70 hover:text-background transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-background/60" />
                <span className="text-background/70">
                  123 Travel Street, Makati City, Philippines
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-background/60" />
                <span className="text-background/70">+63 2 8888 7777</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-background/60" />
                <span className="text-background/70">hello@mjctravels.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-background/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-background/60">
              &copy; {new Date().getFullYear()} MJC Travels. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-sm text-background/60">
              <Link href="/host/register" className="hover:text-background transition-colors">
                Become a Host
              </Link>
              <span>|</span>
              <Link href="/careers" className="hover:text-background transition-colors">
                Careers
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
