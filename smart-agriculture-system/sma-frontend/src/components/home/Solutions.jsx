import React, { useState } from "react";

const tabs = [
  {
    id: "irrigation",
    label: "Smart Irrigation",
    title: "Smart Irrigation",
    description:
      "Our smart irrigation systems use sensor data and weather forecasts to optimize water usage, reducing waste by up to 40% while maintaining optimal crop health.",
    stat: "40%",
    statLabel: "Water saved",
    image:
      "https://images.unsplash.com/photo-1586771107445-b3e7eb9c8b09?w=800&q=80",
  },
  {
    id: "farming",
    label: "Farming Methods",
    title: "Farming Methods",
    description:
      "Precision farming involves the use of technology to optimize crop production by precisely managing inputs such as water, fertilizers, and pesticides. It utilizes data analytics, GPS technology, and sensors to make informed decisions.",
    stat: "60%",
    statLabel: "Yield increase",
    image:
      "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&q=80",
  },
  {
    id: "vertical",
    label: "Vertical Farming",
    title: "Vertical Farming",
    description:
      "Vertical farming uses controlled environments and stacked layers to grow crops year-round, maximizing space efficiency and reducing the need for traditional farmland.",
    stat: "90%",
    statLabel: "Less water used",
    image:
      "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800&q=80",
  },
  {
    id: "energy",
    label: "Energy Solutions",
    title: "Energy Solutions",
    description:
      "Solar-powered farming equipment and renewable energy systems reduce operational costs and environmental impact while maintaining high productivity levels.",
    stat: "35%",
    statLabel: "Cost reduction",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80",
  },
  {
    id: "water",
    label: "Water Conservation",
    title: "Water Conservation",
    description:
      "Advanced water conservation techniques including rainwater harvesting, drip irrigation, and smart monitoring systems help preserve this vital resource.",
    stat: "50%",
    statLabel: "Water conserved",
    image:
      "https://images.unsplash.com/photo-1468421870903-4df1664ac249?w=800&q=80",
  },
];

const Solutions = () => {
  const [activeTab, setActiveTab] = useState("farming");
  const activeData = tabs.find((t) => t.id === activeTab);

  return (
    <section id="solutions" className="py-20 bg-cream-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Tabs */}
          <div>
            <div className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`block w-full text-left px-5 py-3 text-sm font-medium rounded-lg transition-all ${
                    activeTab === tab.id
                      ? "bg-primary-800 text-white"
                      : "text-gray-600 hover:bg-cream-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div>
            <h3 className="text-3xl font-bold text-primary-900 font-serif mb-4">
              {activeData.title}
            </h3>
            <p className="text-gray-600 leading-relaxed mb-6">
              {activeData.description}
            </p>
            <div className="rounded-2xl overflow-hidden mb-6">
              <img
                src={activeData.image}
                alt={activeData.title}
                className="w-full h-64 object-cover"
              />
            </div>
            <div className="inline-flex items-baseline gap-2 bg-cream-200 rounded-xl px-6 py-4">
              <span className="text-4xl font-bold text-primary-800">
                {activeData.stat}
              </span>
              <span className="text-sm text-gray-600">
                {activeData.statLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Solutions;
