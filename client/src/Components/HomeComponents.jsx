import React, { useState } from "react";
import { Link } from "react-router-dom";
import newimage from "../assets/images/new.png";
import { reasons, testimonials } from "../utils/properties";
import bg from "../assets/images/newest.jpg";

const HomeComponents = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subError, setSubError] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setSubError("Please enter a valid email address.");
      return;
    }
    setSubError("");
    setSubscribed(true);
    setEmail("");
  };

  return (
    <section className="bg-[#f5f5f1] py-16 overflow-hidden">
      <div className="layout">
        <div className="flex flex-col justify-between gap-24">
          {/* About Us Section */}
          <div
            id="about"
            className="scroll-mt-24 flex flex-col lg:flex-row justify-between items-center gap-8 lg:gap-[73px]"
          >
            <img
              src={newimage}
              alt="About Vista Realty"
              loading="lazy"
              decoding="async"
              className="w-full lg:w-[458px] h-[320px] rounded-2xl object-cover shadow-lg"
            />
            <div className="flex flex-col gap-8 text-center lg:text-left">
              <div className="flex flex-col gap-3">
                <span className="text-orange-500 font-semibold text-base uppercase tracking-wider">
                  About Us
                </span>
                <h2 className="text-2xl md:text-4xl font-bold text-gray-900">
                  Where Property Meets Simplicity
                </h2>
                <p className="text-sm md:text-base text-[#605E5E] font-normal leading-relaxed">
                  We are a modern real estate platform built to simplify the way
                  people buy, rent, and sell properties. Our goal is to remove
                  the stress, confusion, and unnecessary costs often associated
                  with property transactions by creating a seamless and
                  transparent experience for everyone.
                </p>
              </div>
              <div>
                <Link
                  to="/properties"
                  className="inline-block rounded-xl bg-brand hover:bg-brand-hover px-7 py-3.5 text-white font-medium shadow-md shadow-brand/20 transition-colors"
                >
                  Explore Listings
                </Link>
              </div>
            </div>
          </div>

          {/* Why Choose Us */}
          <div>
            <span className="text-orange-500 font-semibold text-base uppercase tracking-wider block text-center mb-2">
              Why choose us
            </span>
            <h2 className="text-2xl md:text-4xl font-bold text-center mb-12 text-gray-900">
              Why Choose Vista Realty
            </h2>
            <div className="w-full grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reasons.map((reason) => {
                const { id, icons: Icon, title, text } = reason;
                return (
                  <div
                    key={id}
                    className="flex flex-col gap-4 items-center text-center w-full rounded-2xl bg-white shadow-sm hover:shadow-lg border border-gray-200/80 py-8 px-6 transition-shadow"
                  >
                    <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-soft">
                      <Icon className="w-7 h-7 text-brand" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {title}
                    </h3>
                    <p className="text-sm text-[#605E5E] leading-relaxed">
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Testimonials */}
          <div>
            <span className="text-orange-500 font-semibold text-base uppercase tracking-wider block text-center mb-2">
              Testimonials
            </span>
            <h2 className="text-2xl md:text-4xl font-bold text-center mb-12 text-gray-900">
              What Our Satisfied Clients Say
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 justify-center gap-7">
              {testimonials.map((testimonial) => {
                const { id, position, image, title, text, line } = testimonial;
                return (
                  <div
                    key={id}
                    className="flex flex-col justify-between gap-5 w-full text-[#403F3F] rounded-2xl bg-white shadow-sm hover:shadow-lg border border-gray-200/80 p-6 transition-shadow"
                  >
                    <p className="text-sm text-[#605E5E] leading-relaxed italic">
                      &ldquo;{text}&rdquo;
                    </p>
                    {line && (
                      <img
                        src={line}
                        alt=""
                        loading="lazy"
                        className="w-full opacity-30"
                      />
                    )}
                    <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                      <img
                        src={image}
                        alt={title}
                        loading="lazy"
                        decoding="async"
                        width={52}
                        height={52}
                        className="w-13 h-13 rounded-full object-cover ring-2 ring-purple-100"
                      />
                      <div>
                        <h3 className="text-base font-semibold text-gray-900">
                          {title}
                        </h3>
                        <p className="text-xs text-[#605E5E]">{position}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Newsletter Banner */}
          <div
            style={{ backgroundImage: `url(${bg})` }}
            className="bg-cover bg-center bg-no-repeat min-h-[420px] sm:h-[460px] rounded-3xl w-full flex items-center justify-center p-4 shadow-xl overflow-hidden"
          >
            <div className="flex py-10 px-6 text-center text-white flex-col items-center w-full max-w-xl gap-6 backdrop-blur-md bg-black/45 border border-white/20 rounded-3xl shadow-2xl">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold">
                  No Spam Promise
                </h2>
                <p className="text-sm md:text-base text-gray-200 mt-2">
                  Are you a landlord? Discover ways to increase your home&apos;s
                  value and get listed.
                </p>
              </div>

              {subscribed ? (
                <div className="w-full rounded-xl bg-green-500/20 border border-green-300/40 px-5 py-3.5 text-sm font-medium text-green-100">
                  Thanks for subscribing! We&apos;ll keep you updated with new
                  property insights.
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  noValidate
                  className="flex flex-col gap-2 w-full"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (subError) setSubError("");
                      }}
                      className="text-white border border-white/40 bg-white/10 px-5 py-3.5 w-full placeholder-white/70 outline-none rounded-xl focus:border-white focus:bg-white/20 transition-all text-sm"
                      placeholder="Enter your email"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-brand hover:bg-brand-hover px-7 py-3.5 w-full sm:w-auto shrink-0 cursor-pointer text-white font-medium shadow-md transition-colors"
                    >
                      Submit
                    </button>
                  </div>
                  {subError && (
                    <p className="text-xs text-red-200 text-left">{subError}</p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeComponents;
