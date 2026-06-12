'use client'

import { Check, ArrowRight, Zap, TrendingUp, Shield } from 'lucide-react'
import Link from 'next/link'
import Footer from '@/components/footer'

export default function PricingPage() {
  const plans = [
    {
      name: 'Starter',
      description: 'Perfect for small manufacturing teams',
      price: 299,
      period: 'month',
      features: [
        'Up to 5 users',
        'Basic production tracking',
        'Standard analytics',
        'Email support',
        '30 days data history',
        'API access',
      ],
      highlight: false,
      cta: 'Start Free Trial',
    },
    {
      name: 'Professional',
      description: 'For growing manufacturing operations',
      price: 799,
      period: 'month',
      features: [
        'Unlimited users',
        'Advanced production tracking',
        'Real-time analytics & dashboards',
        'Priority email & chat support',
        '1 year data history',
        'API access',
        'Custom integrations',
        'Mobile app access',
      ],
      highlight: true,
      cta: 'Start Free Trial',
    },
    {
      name: 'Enterprise',
      description: 'For large-scale operations',
      price: null,
      period: 'custom',
      features: [
        'Everything in Professional',
        'Unlimited data history',
        '24/7 phone & dedicated support',
        'Custom workflows',
        'Advanced security',
        'Multi-site management',
        'White-label options',
        'SLA guarantee',
      ],
      highlight: false,
      cta: 'Contact Sales',
    },
  ]

  return (
    <div className="w-full bg-gradient-to-b from-[#0F172A] via-[#1A2747] to-[#0F172A] min-h-screen">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#F97316]/10 rounded-full blur-3xl opacity-40" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-[#3B5998]/10 rounded-full blur-3xl opacity-30" />
        <div className="absolute top-1/2 left-0 w-72 h-72 bg-[#F97316]/5 rounded-full blur-3xl opacity-20" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 border-b border-[#2D3E52]/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group transition-transform duration-300 hover:scale-105">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center shadow-lg shadow-[#F97316]/30">
              <svg
                className="w-6 h-6 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-white">Alloy Craft</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link href="/" className="text-[#A0AEC0] hover:text-white transition-colors duration-200">
              Back to Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4 leading-tight">
            Simple, Transparent
            <br />
            <span className="bg-gradient-to-r from-[#F97316] to-[#FFA500] bg-clip-text text-transparent">
              Pricing Plans
            </span>
          </h1>
          <p className="text-xl text-[#A0AEC0] max-w-2xl mx-auto font-light">
            Choose the perfect plan for your manufacturing operations. All plans include a 14-day free trial.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative group ${plan.highlight ? 'md:scale-105' : ''}`}
            >
              {/* Glow effect for featured plan */}
              {plan.highlight && (
                <div className="absolute -inset-1 bg-gradient-to-r from-[#F97316]/40 via-[#3B5998]/20 to-[#F97316]/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              )}

              <div className="absolute -inset-0.5 bg-gradient-to-r from-[#F97316]/20 via-[#3B5998]/10 to-[#F97316]/10 rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity duration-500" />

              <div className={`relative bg-[#1A2747]/80 backdrop-blur-2xl border rounded-2xl p-8 h-full flex flex-col transition-all duration-300 ${
                plan.highlight 
                  ? 'border-[#F97316]/50 shadow-2xl shadow-[#F97316]/20' 
                  : 'border-[#2D3E52]/60 hover:border-[#2D3E52]/80'
              }`}>
                {/* Featured Badge */}
                {plan.highlight && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <div className="bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white px-4 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                      <Zap className="w-4 h-4" />
                      Most Popular
                    </div>
                  </div>
                )}

                {/* Plan Header */}
                <div className="mb-8 pt-2">
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-[#A0AEC0] text-sm font-light">{plan.description}</p>
                </div>

                {/* Price */}
                <div className="mb-8">
                  {plan.price ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-bold text-white">${plan.price}</span>
                      <span className="text-[#A0AEC0] text-lg">/{plan.period}</span>
                    </div>
                  ) : (
                    <div className="text-3xl font-bold text-white">Custom Pricing</div>
                  )}
                  <p className="text-[#718096] text-xs mt-2">Billed monthly, cancel anytime</p>
                </div>

                {/* CTA Button */}
                <button
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 group mb-8 active:scale-95 ${
                    plan.highlight
                      ? 'bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white hover:shadow-lg hover:shadow-[#F97316]/50'
                      : 'border border-[#2D3E52] text-[#F5F5F5] hover:bg-[#2D3E52]/50 hover:border-[#F97316]/50'
                  }`}
                >
                  <span>{plan.cta}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Features List */}
                <div className="space-y-4 flex-1">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-3">
                      <Check className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                        plan.highlight ? 'text-[#F97316]' : 'text-[#3B5998]'
                      }`} />
                      <span className="text-[#A0AEC0] text-sm font-light">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Section */}
        <div className="mt-20 pt-16 border-t border-[#2D3E52]/50">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Compare Plans</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2D3E52]/50">
                  <th className="text-left py-4 px-6 text-[#A0AEC0] font-medium text-sm">Feature</th>
                  <th className="text-center py-4 px-6 text-white font-medium text-sm">Starter</th>
                  <th className="text-center py-4 px-6 text-white font-medium text-sm">Professional</th>
                  <th className="text-center py-4 px-6 text-white font-medium text-sm">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: 'Users', starter: '5', professional: 'Unlimited', enterprise: 'Unlimited' },
                  { feature: 'Production Tracking', starter: 'Basic', professional: 'Advanced', enterprise: 'Advanced' },
                  { feature: 'Analytics', starter: 'Standard', professional: 'Real-time', enterprise: 'Real-time' },
                  { feature: 'Data History', starter: '30 days', professional: '1 year', enterprise: 'Unlimited' },
                  { feature: 'API Access', starter: '✓', professional: '✓', enterprise: '✓' },
                  { feature: 'Integrations', starter: '–', professional: 'Custom', enterprise: 'Custom' },
                  { feature: 'Mobile App', starter: '–', professional: '✓', enterprise: '✓' },
                  { feature: 'Support', starter: 'Email', professional: 'Priority', enterprise: '24/7' },
                ].map((row, index) => (
                  <tr key={index} className="border-b border-[#2D3E52]/30 hover:bg-[#1A2747]/50 transition-colors duration-200">
                    <td className="py-4 px-6 text-[#A0AEC0] text-sm font-medium">{row.feature}</td>
                    <td className="py-4 px-6 text-center text-[#A0AEC0] text-sm">{row.starter}</td>
                    <td className="py-4 px-6 text-center text-[#A0AEC0] text-sm">{row.professional}</td>
                    <td className="py-4 px-6 text-center text-[#A0AEC0] text-sm">{row.enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 pt-16 border-t border-[#2D3E52]/50">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Frequently Asked Questions</h2>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              {
                q: 'Can I upgrade or downgrade anytime?',
                a: 'Yes, you can change your plan at any time. Changes take effect at your next billing cycle.'
              },
              {
                q: 'Is there a setup fee?',
                a: 'No, there are no setup fees or hidden charges. You only pay the monthly subscription price.'
              },
              {
                q: 'Do you offer annual billing discounts?',
                a: 'Yes, annual plans come with 20% discount. Contact our sales team for details.'
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept credit cards, wire transfers, and ACH payments for enterprise customers.'
              },
            ].map((faq, index) => (
              <div key={index} className="bg-[#1A2747]/50 border border-[#2D3E52]/50 rounded-xl p-6 hover:border-[#2D3E52]/80 transition-colors duration-300">
                <h3 className="text-white font-bold mb-3 flex items-start gap-2">
                  <span className="text-[#F97316] text-lg">•</span>
                  {faq.q}
                </h3>
                <p className="text-[#A0AEC0] text-sm font-light">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 pt-16 border-t border-[#2D3E52]/50">
          <div className="bg-gradient-to-r from-[#1A2747]/80 to-[#0F172A]/80 border border-[#2D3E52]/60 rounded-2xl p-12 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Ready to Transform Your Operations?</h2>
            <p className="text-[#A0AEC0] text-lg font-light mb-8 max-w-2xl mx-auto">
              Join hundreds of manufacturing companies that trust AlloyCraft Operations to streamline their workflow.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup"
                className="px-8 py-3 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white font-medium hover:shadow-lg hover:shadow-[#F97316]/50 transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                <span>Start Free Trial</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="px-8 py-3 rounded-lg border border-[#2D3E52] text-[#F5F5F5] font-medium hover:bg-[#2D3E52]/50 transition-all duration-300">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  )
}
