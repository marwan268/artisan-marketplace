import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Package,
  RefreshCw,
  Wrench,
  Heart,
  Truck,
} from "lucide-react";

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "Do you offer free shipping?",
      answer:
        "Yes! We offer free standard shipping on all orders over $99 within the continental US. Express shipping options are available at an additional cost.",
      icon: <Truck className="w-5 h-5 text-amber-600" />,
    },
    {
      question: "Can I return an item if I change my mind?",
      answer:
        "Absolutely! We offer a 30-day return policy for unused items in original packaging. Some items may have specific return conditions - please check the product page for details.",
      icon: <RefreshCw className="w-5 h-5 text-amber-600" />,
    },
    {
      question: "Do your products require assembly?",
      answer:
        "Most of our furniture comes with easy-to-follow assembly instructions and all necessary tools. Some smaller items come fully assembled. Assembly difficulty level is indicated on each product page.",
      icon: <Wrench className="w-5 h-5 text-amber-600" />,
    },
    {
      question: "How do I care for my furniture?",
      answer:
        "We provide specific care instructions with each product. Generally, we recommend using mild cleaners, avoiding direct sunlight for extended periods, and using coasters or mats to protect surfaces.",
      icon: <Heart className="w-5 h-5 text-amber-600" />,
    },
    {
      question: "Do you offer assembly services for large furniture items?",
      answer:
        "Yes, for select regions and products, we offer optional assembly services at checkout. Availability and pricing may vary depending on your location and the item ordered. Check the product page or contact our support team for more details.",
      icon: <Package className="w-5 h-5 text-amber-600" />,
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Get the Details Before You Decide
          </h2>
          {/* Decorative line */}
          <div className="mt-4 flex justify-center">
            <div className="w-24 h-1 bg-gradient-to-r from-primary-50 to-primary-100 rounded-full"></div>
          </div>
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Find helpful answers about shipping, returns, care, and everything in
          between
        </p>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-md"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50 rounded-xl"
                aria-expanded={openIndex === index}
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">{faq.icon}</div>
                  <span className="text-lg font-semibold text-gray-800">
                    {faq.question}
                  </span>
                </div>
                <div className="flex-shrink-0 ml-4">
                  {openIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              {/* Answer - Animated */}
              <div
                className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${
                  openIndex === index
                    ? "max-h-96 pb-5 opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <div className="pt-2 pb-2 border-t border-gray-100">
                  <p className="text-gray-600 leading-relaxed pl-12">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-6">
            Still have questions? We&apos;re here to help!
          </p>
          <button className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm hover:shadow-md transition-all duration-300">
            Contact Support
            <svg
              className="ml-2 w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
