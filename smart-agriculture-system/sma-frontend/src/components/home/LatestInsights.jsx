import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const articles = [
  {
    title: "How AI Is Revolutionizing Modern Agriculture",
    category: "Technology",
    image:
      "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&q=80",
  },
  {
    title: "Sustainable Farming Practices for 2025",
    category: "Sustainability",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&q=80",
  },
  {
    title: "The Future of Organic Farming Markets",
    category: "Market Trends",
    image:
      "https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c10?w=400&q=80",
  },
];

const LatestInsights = () => {
  return (
    <section className="py-20 bg-cream-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl lg:text-4xl font-bold text-primary-900 font-serif">
              Latest Insights & Tips
            </h2>
            <p className="mt-3 text-gray-600 max-w-xl">
              Stay Updated With The Newest Trends, Tips, And Expert Advice In
              Agriculture.
            </p>
          </div>
          <Link
            to="/news"
            className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-primary-800 hover:text-primary-900"
          >
            View All Articles
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {articles.map((article, i) => (
            <Link
              key={i}
              to="/news"
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="overflow-hidden">
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <span className="inline-block px-3 py-1 text-xs font-medium text-primary-800 bg-primary-50 rounded-full mb-3">
                  {article.category}
                </span>
                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-800 transition-colors">
                  {article.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>

        <div className="md:hidden text-center mt-8">
          <Link
            to="/news"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary-800"
          >
            View All Articles
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LatestInsights;
