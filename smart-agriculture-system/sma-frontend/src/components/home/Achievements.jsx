import React from "react";

const stats = [
  { value: "2.8M", description: "Crop acres monitored across the nation" },
  { value: "3.2M", description: "Supported the delivery of 3.2 million acres" },
  { value: "$75M", description: "Provided over $75 million financial support directly to farmers" },
  { value: "10", description: "Expanded our reach to 10 countries across multiple continents" },
];

const Achievements = () => {
  return (
    <section className="relative py-24">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1920&q=80"
          alt="Farmland"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-primary-950/75" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-bold text-white font-serif">
            Our Top Achievement
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/10"
            >
              <p className="text-3xl lg:text-4xl font-bold text-white mb-2">
                {stat.value}
              </p>
              <p className="text-sm text-gray-300 leading-relaxed">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Achievements;
