'use client'

import { MapPin, Phone, Mail, Linkedin, Twitter, Facebook } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[#0A0F1F] border-t border-[#2D3E52]/30">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <span className="text-lg font-bold text-white">AlloyCraft</span>
            </div>
            <p className="text-[#A0AEC0] text-sm leading-relaxed">
              Enterprise-grade manufacturing management for modern industrial operations. Powering the future of alloy-craft production.
            </p>
          </div>

          {/* Company */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider">
              Company
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Careers
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Blog
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Press
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider">
              Support
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Help Center
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Documentation
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  API Reference
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Contact Support
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider">
              Legal
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Cookie Policy
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#A0AEC0] hover:text-[#F97316] transition-colors text-sm"
                >
                  Compliance
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Contact & Address Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-t border-[#2D3E52]/30">
          {/* Address */}
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <MapPin className="w-5 h-5 text-[#F97316] mt-1" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-2">
                Headquarters
              </h4>
              <p className="text-[#A0AEC0] text-sm leading-relaxed">
                123 Industrial Avenue
                <br />
                Tech Park, Suite 500
                <br />
                Mumbai, Maharashtra 400001
                <br />
                India
              </p>
            </div>
          </div>

          {/* Phone */}
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <Phone className="w-5 h-5 text-[#F97316] mt-1" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-2">
                Contact Numbers
              </h4>
              <p className="text-[#A0AEC0] text-sm leading-relaxed">
                <a
                  href="tel:+919876543210"
                  className="hover:text-[#F97316] transition-colors"
                >
                  +91 98765 43210
                </a>
                <br />
                <a
                  href="tel:+919876543211"
                  className="hover:text-[#F97316] transition-colors"
                >
                  +91 98765 43211
                </a>
                <br />
                <span className="text-xs text-[#718096]">24/7 Support Available</span>
              </p>
            </div>
          </div>

          {/* Email */}
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <Mail className="w-5 h-5 text-[#F97316] mt-1" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-2">
                Email Support
              </h4>
              <p className="text-[#A0AEC0] text-sm leading-relaxed">
                <a
                  href="mailto:support@alloycraft.com"
                  className="hover:text-[#F97316] transition-colors"
                >
                  support@alloycraft.com
                </a>
                <br />
                <a
                  href="mailto:sales@alloycraft.com"
                  className="hover:text-[#F97316] transition-colors"
                >
                  sales@alloycraft.com
                </a>
                <br />
                <span className="text-xs text-[#718096]">Response within 2 hours</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-[#2D3E52]/30 bg-[#0F172A]/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            {/* Copyright */}
            <p className="text-[#718096] text-sm">
              © {currentYear} AlloyCraft Operations. All rights reserved.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-6">
              <a
                href="#"
                className="text-[#718096] hover:text-[#F97316] transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="text-[#718096] hover:text-[#F97316] transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="text-[#718096] hover:text-[#F97316] transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
