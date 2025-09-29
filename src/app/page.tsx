import { Button } from "@/components/ui/button";
import Image from "next/image";

import { Shield, Award, CheckCircle, Users } from "lucide-react";
import React from "react";
import Link from "next/link";

const Home: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Hero Section */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-2">
        {/* Left Content with Gradient */}
        <div
          className="flex flex-col justify-center px-8 md:px-16
           bg-gradient-to-br from-red-600 via-red-500 to-blue-700 text-white relative overflow-hidden"
        >
          {/* Decorative Blur Circles */}
          <div className="absolute top-20 right-20 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-20 left-20 w-24 h-24 bg-yellow-300/20 rounded-full blur-lg"></div>
          <div className="absolute top-1/2 right-10 w-16 h-16 bg-blue-300/20 rounded-full blur-md"></div>

          {/* Content */}
          <div className="relative z-10 max-w-lg">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Live a{" "}
              <span className="block text-yellow-300">Life of Pride</span>
            </h1>

            <p className="text-lg opacity-90 mb-8 leading-relaxed">
              At HDFC Life, we are committed to offering innovative products and
              services that empower individuals to secure their future with
              confidence. For over two decades, we’ve been providing life
              insurance solutions across{" "}
              <span className="font-semibold">
                protection, pension, savings, investment, annuity, and health
              </span>{" "}
              — covering the key risks of mortality, morbidity, and longevity.
            </p>

            <p className="text-base opacity-80 mb-10 leading-relaxed">
              Our long-standing strategy of a balanced product mix, diversified
              distribution, continuous product innovation, and re-imagining
              insurance through technology has enabled us to stay resilient in
              an ever-changing environment.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 mb-12">
              <Link href="/login">
                <Button
                  className="w-40 h-12 bg-gradient-to-r from-red-600 to-blue-700
                   hover:from-red-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-lg transition-all"
                >
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">
                Trusted by 6M+ Customers
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-3">
                  <Award className="w-5 h-5 text-yellow-300" />
                  <span>Best Insurance Provider</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span>99.6% Claim Settlement</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-blue-300" />
                  <span>Same Day Claim Processing</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-purple-300" />
                  <span>24/7 Customer Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Image */}
        <div className="hidden md:flex items-center justify-center">
          <Image
            src="/heroImg.jpg" // Place heroImg.jpg inside /public folder
            alt="Secure Platform"
            width={800}
            height={800}
            className="w-full h-full object-cover"
            priority
          />
        </div>
      </main>
    </div>
  );
};

export default Home;
