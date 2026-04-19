import React, { useState } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

const testimonials = [
  {
    name: "Michael R.",
    role: "Crop Farmer",
    text: "We Started Using Their Smart Irrigation And Organic Fertilizer Program Last Season. The Results Have Been Incredible. The Plants Grow Stronger, Required Less Water, And Produced Visibly Healthier Grains. What I Appreciate Most Is The Ongoing Support.",
    rating: 4.5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
  },
  {
    name: "Sarah K.",
    role: "Organic Farmer",
    text: "The disease detection feature saved my entire tomato crop last season. I uploaded a photo and within seconds got a diagnosis and treatment plan. The AI accuracy is remarkable and the recommendations were spot-on.",
    rating: 5.0,
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop",
  },
  {
    name: "Ahmed B.",
    role: "Agricultural Engineer",
    text: "The yield prediction tool helped us plan better for the harvest season. We were able to optimize our resources and reduce waste significantly. A game-changer for modern farming.",
    rating: 4.8,
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
  },
];

const Testimonials = () => {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((c) => (c + 1) % testimonials.length);
  const prev = () => setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);

  const t = testimonials[current];

  return (
    <section className="py-20 bg-cream-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Stars */}
        <div className="flex items-center justify-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-5 w-5 ${
                i < Math.floor(t.rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
              }`}
            />
          ))}
          <span className="ml-2 text-sm font-medium text-gray-600">
            {t.rating}(30)
          </span>
        </div>

        {/* Quote */}
        <p className="text-lg md:text-xl text-gray-700 leading-relaxed mt-6 mb-8 max-w-3xl mx-auto">
          "{t.text}"
        </p>

        {/* Author */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <img
            src={t.avatar}
            alt={t.name}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div className="text-left">
            <p className="font-semibold text-gray-900">{t.name}</p>
            <p className="text-sm text-gray-500">{t.role}</p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={prev}
            className="p-2 rounded-full border border-gray-300 hover:bg-gray-100 transition"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>
          <button
            onClick={next}
            className="p-2 rounded-full border border-gray-300 hover:bg-gray-100 transition"
          >
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
