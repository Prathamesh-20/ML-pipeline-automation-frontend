'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Home() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const features = [
    {
      icon: '📊',
      title: 'Smart Data Analysis',
      description: 'Upload any dataset and get instant insights, quality scores, and recommendations.',
    },
    {
      icon: '🤖',
      title: 'AutoML',
      description: 'Let AI automatically select the best algorithm and hyperparameters for your data.',
    },
    {
      icon: '📈',
      title: 'Interactive Visualizations',
      description: 'Understand your data and model performance through beautiful, interactive charts.',
    },
    {
      icon: '🎯',
      title: 'User-Centric Design',
      description: 'Clear explanations at every step. No data science knowledge required.',
    },
    {
      icon: '⚡',
      title: 'One-Click Training',
      description: 'Train classification, regression, or clustering models with a single click.',
    },
    {
      icon: '📦',
      title: 'Export & Deploy',
      description: 'Download trained models and make predictions on new data instantly.',
    },
  ];

  const steps = [
    { number: '01', title: 'Upload', description: 'Drop your CSV file' },
    { number: '02', title: 'Analyze', description: 'Review AI insights' },
    { number: '03', title: 'Preprocess', description: 'Clean your data' },
    { number: '04', title: 'Train', description: 'Build your model' },
    { number: '05', title: 'Results', description: 'See performance' },
  ];

  return (
    <main className="relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🧠</span>
            <span className="font-bold text-xl">ML Pipeline</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/upload" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className={`max-w-5xl mx-auto text-center transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="gradient-text">No-Code</span> Machine Learning
          </h1>
          <p className="text-xl md:text-2xl text-white/60 mb-8 max-w-3xl mx-auto">
            Upload your data, get AI-powered insights, and train production-ready models — 
            all without writing a single line of code.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/upload" className="btn-primary text-lg">
              Start Building →
            </Link>
            <button className="btn-secondary text-lg">
              Watch Demo
            </button>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap justify-center gap-4 md:gap-8">
            {steps.map((step, index) => (
              <div 
                key={step.number}
                className={`flex items-center gap-4 transition-all duration-500 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center font-bold text-sm">
                    {step.number}
                  </div>
                  <span className="mt-2 font-semibold">{step.title}</span>
                  <span className="text-xs text-white/40">{step.description}</span>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden md:block w-12 h-0.5 bg-gradient-to-r from-primary-500/50 to-transparent" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Everything You Need
          </h2>
          <p className="text-white/60 text-center mb-12 max-w-2xl mx-auto">
            Powerful features designed for everyone — from beginners to data scientists.
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={feature.title}
                className={`glass rounded-2xl p-6 card-hover transition-all duration-500 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
                style={{ transitionDelay: `${index * 100 + 300}ms` }}
              >
                <span className="text-4xl mb-4 block">{feature.icon}</span>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-white/60">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="glass rounded-3xl p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-accent-500/10" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to build your first model?
              </h2>
              <p className="text-white/60 mb-8 max-w-xl mx-auto">
                Upload a CSV file and let our AI guide you through the entire machine learning pipeline.
              </p>
              <Link href="/upload" className="btn-primary text-lg inline-block">
                Upload Dataset →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/10">
        <div className="max-w-6xl mx-auto text-center text-white/40">
          <p>Built with ❤️ by Prathamesh Sawle | ML Pipeline Automation Platform</p>
        </div>
      </footer>
    </main>
  );
}
