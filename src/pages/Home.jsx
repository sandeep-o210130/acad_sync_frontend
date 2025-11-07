import React, { useState, useEffect } from "react";

import { useNavigate } from "@tanstack/react-router";
import {
  Menu,
  X,
  BookOpen,
  Users,
  BarChart3,
  MessageCircle,
  FileQuestion,
  Award,
  ArrowRight,
  Play,
  Check,
} from "lucide-react";

const Home = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState({});

  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible((prev) => ({
              ...prev,
              [entry.target.id]: true,
            }));
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll("[id]");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const features = [
    {
      icon: <BookOpen className="w-8 h-8 text-white" />,
      title: "Attendance Management",
      to: "/attendance",
      description:
        "Smart attendance tracking with real-time analytics, automated reports, and seamless integration across all university departments.",
    },
    {
      icon: <Users className="w-8 h-8 text-white" />,
      title: "Project Tracker",
      to: "/projects",
      description:
        "Effortlessly organize students into groups, manage deliverables, and monitor progress across every lab project.",
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-white" />,
      title: "Class Elections",
      to: "/elections",
      description:
        "Run transparent, digital polls for CR/GR positions with live tallies and automated role assignment.",
    },
    {
      icon: <MessageCircle className="w-8 h-8 text-white" />,
      title: "Lost & Found",
      to: "/lost-found",
      description:
        "Centralized system for managing lost and found items with smart matching algorithms and instant notifications.",
    },
    {
      icon: <FileQuestion className="w-8 h-8 text-white" />,
      title: "Smart Quizzes",
      to: "/quiz",
      description:
        "Create, manage, and analyze quizzes with advanced features like auto-grading, performance analytics, and personalized feedback.",
    },
    {
      icon: <Award className="w-8 h-8 text-white" />,
      title: "Task Management",
      to: "/tasks",
      description:
        "Comprehensive dashboard with detailed insights, progress tracking, and performance metrics for lab assignments.",
    },
  ];

  const stats = [
    { number: "10K+", label: "Active Students" },
    { number: "500+", label: "Faculty Members" },
    { number: "99.9%", label: "Uptime" },
    { number: "24/7", label: "Support" },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed w-full top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Acadsync
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              <a
                href="#features"
                className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
              >
                Features
              </a>
              <a
                href="#about"
                className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
              >
                About
              </a>
              <a
                href="#pricing"
                className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
              >
                Pricing
              </a>
              <a
                href="#contact"
                className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
              >
                Contact
              </a>
              <a
                href="#contact"
                className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
              >
                Help
              </a>
            </nav>

            <div className="hidden md:flex items-center space-x-4">
              <button
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
                onClick={() =>
                  navigate({
                    to: "/login",
                  })
                }
              >
                Sign In
              </button>
              <button
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-2 py-2 rounded-lg font-medium hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                onClick={() => navigate({ to: "/me" })}
              >
                Get Started
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-700"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100">
            <div className="px-4 py-2 space-y-2">
              <a
                href="#features"
                className="block py-2 text-gray-700 hover:text-blue-600"
              >
                Features
              </a>
              <a
                href="#about"
                className="block py-2 text-gray-700 hover:text-blue-600"
              >
                About
              </a>
              <a
                href="#pricing"
                className="block py-2 text-gray-700 hover:text-blue-600"
              >
                Pricing
              </a>
              <a
                href="#contact"
                className="block py-2 text-gray-700 hover:text-blue-600"
              >
                Contact
              </a>
              <div className="pt-2 space-y-2">
                <button className="block w-full text-left py-2 text-gray-700">
                  Sign In
                </button>
                <button className="block w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg font-medium">
                  Get Started
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-20 bg-gradient-to-br from-blue-50 via-white to-purple-50 ">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl mt-14 font-bold text-gray-900 mb-6 animate-fade-in-up leading-16">
              Complete
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent block">
                University Management
              </span>
              System
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto animate-fade-in-up animation-delay-200">
              Streamline attendance, manage groups, conduct polls, handle
              queries, and create quizzes - all in one powerful platform
              designed for modern universities.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up animation-delay-400">
              <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg font-medium text-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center justify-center group">
                Start Free Trial
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
              </button>
              <button className="border-2 border-blue-600 text-blue-600 px-8 py-4 rounded-lg font-medium text-lg hover:bg-blue-600 hover:text-white transition-all duration-300 flex items-center justify-center group">
                <Play className="mr-2 w-5 h-5" />
                Watch Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Powerful Features for Modern Universities
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to manage your university efficiently, all
              integrated into one seamless platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:-translate-y-2 group ${
                  isVisible.features ? "animate-fade-in-up" : "opacity-0"
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={
                  feature?.to ? () => navigate({ to: feature.to }) : () => {}
                }
              >
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div
                key={index}
                className={`transform hover:scale-105 transition-transform duration-300 ${
                  isVisible.features ? "animate-fade-in-up" : "opacity-0"
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <h3 className="text-4xl md:text-5xl font-bold mb-2">
                  {stat.number}
                </h3>
                <p className="text-blue-100 text-lg">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Why Choose Acadsync?
              </h2>
              <div className="space-y-4">
                {[
                  "Integrated solution for all university management needs",
                  "Real-time analytics and reporting",
                  "Mobile-first design for on-the-go access",
                  "Scalable architecture supporting thousands of users",
                  "24/7 customer support and training",
                  "GDPR compliant and secure data handling",
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="bg-green-500 rounded-full p-1">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-gray-700 text-lg">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl p-8 text-center">
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                  Ready to Get Started?
                </h3>
                <p className="text-gray-600 mb-6">
                  Join thousands of universities already using Acadsync
                </p>
                <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
                  Start Your Free Trial
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Transform Your University Today
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Ready to revolutionize your university management? Get started with
            Acadsync and experience the difference.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg font-medium text-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              Get Started Free
            </button>
            <button className="text-blue-600 border-2 border-blue-600 px-8 py-4 rounded-lg font-medium text-lg hover:bg-blue-600 hover:text-white transition-all duration-300">
              Schedule Demo
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
                Acadsync
              </div>
              <p className="text-gray-400 mb-6 max-w-md">
                The complete university management system designed to streamline
                operations and enhance the educational experience.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Security
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Updates
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Training
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Acadsync. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 200ms;
        }

        .animation-delay-400 {
          animation-delay: 400ms;
        }
      `}</style>
    </div>
  );
};

export default Home;
