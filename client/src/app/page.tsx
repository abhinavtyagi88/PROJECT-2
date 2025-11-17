'use client';

import { AnimatedTestimonials } from '@/components/ui/animated-testimonials';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';


export default function LandingPage() {
  const [currentDeal, setCurrentDeal] = useState(0);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [activeCategory, setActiveCategory] = useState('Women\'s Fashion');
  const [email, setEmail] = useState('');

  // const testimonials = [
  //   {
  //     quote:
  //       "The attention to detail and innovative features have completely transformed our workflow. This is exactly what we've been looking for.",
  //     name: "Sarah Chen",
  //     designation: "Product Manager at TechFlow",
  //     src: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=3560&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  //   },
  //   {
  //     quote:
  //       "Implementation was seamless and the results exceeded our expectations. The platform's flexibility is remarkable.",
  //     name: "Michael Rodriguez",
  //     designation: "CTO at InnovateSphere",
  //     src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=3540&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  //   },
  //   {
  //     quote:
  //       "This solution has significantly improved our team's productivity. The intuitive interface makes complex tasks simple.",
  //     name: "Emily Watson",
  //     designation: "Operations Director at CloudScale",
  //     src: "https://images.unsplash.com/photo-1623582854588-d60de57fa33f?q=80&w=3540&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  //   },
  //   {
  //     quote:
  //       "Outstanding support and robust features. It's rare to find a product that delivers on all its promises.",
  //     name: "James Kim",
  //     designation: "Engineering Lead at DataPro",
  //     src: "https://images.unsplash.com/photo-1636041293178-808a6762ab39?q=80&w=3464&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  //   },
  //   {
  //     quote:
  //       "The scalability and performance have been game-changing for our organization. Highly recommend to any growing business.",
  //     name: "Lisa Thompson",
  //     designation: "VP of Technology at FutureNet",
  //     src: "https://images.unsplash.com/photo-1624561172888-ac93c696e10c?q=80&w=2592&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  //   },
  // ];

  // Deals data
  const deals = [
    {
      id: 1,
      image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-11-15%20130353-cTbbsIC68ibv1hicaUGDNX6EdBmS2S.png',
      title: 'Spring Sale',
      discount: '30% OFF',
    },
    {
      id: 2,
      image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-11-15%20130353-cTbbsIC68ibv1hicaUGDNX6EdBmS2S.png',
      title: 'Summer Collection',
      discount: '25% OFF',
    },
  ];

  // Testimonials data
  const testimonials = [
    {
      name: 'James K.',
      role: 'Traveler',
      src: 'https://i.pinimg.com/1200x/1d/45/cc/1d45cc74fdfe33e2b43c54942f372a77.jpg',
      quote: 'You won\'t regret it. I would like to personally thank you for your outstanding product. Absolutely wonderful!',
      rating: 5,
    },
    {
      name: 'Sarah M.',
      role: 'Customer',
      src: 'https://i.pinimg.com/736x/2b/4f/14/2b4f14fb5006c4cb8e884e49f968f593.jpg',
      quote: 'Best quality and amazing service. Highly recommended!',
      rating: 5,
    },
    {
      name: 'John W.',
      role: 'Buyer',
      src: 'https://i.pinimg.com/736x/05/b9/d8/05b9d88b3a584b382f208c0d225adfed.jpg',
      quote: 'I was looking for. Thank you for making it pleasant and hassle free!',
      rating: 5,
    },
  ];

  // Products data
  const products = [
    {
      id: 1,
      name: 'Shiny Dress',
      brand: 'Al Karam',
      price: '$95.50',
      reviews: '(4.1k)',
      image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-11-15%20130401-IOT3ceajjwUDD3ELOv3cUJ0s0VAfak.png',
      status: 'Almost Sold Out',
      rating: 5,
    },
    {
      id: 2,
      name: 'Long Dress',
      brand: 'Al Karam',
      price: '$95.50',
      reviews: '(4.1k)',
      image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-11-15%20130401-IOT3ceajjwUDD3ELOv3cUJ0s0VAfak.png',
      status: 'Almost Sold Out',
      rating: 5,
    },
    {
      id: 3,
      name: 'Full Sweater',
      brand: 'Al Karam',
      price: '$95.50',
      reviews: '(4.1k)',
      image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-11-15%20130401-IOT3ceajjwUDD3ELOv3cUJ0s0VAfak.png',
      status: 'Almost Sold Out',
      rating: 5,
    },
  ];

  const categories = ['Men\'s Fashion', 'Women\'s Fashion', 'Woman Accessories', 'Men Accessories', 'Discount Deals'];

  const features = [
    { icon: '⭐', title: 'High Quality', desc: 'Crafted from top materials' },
    { icon: '🏆', title: 'Warranty Protection', desc: 'Over 2 years' },
    { icon: '📦', title: 'Free Shipping', desc: 'Order over 150 $' },
    { icon: '🎧', title: '24 / 7 Support', desc: 'Dedicated support' },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      

      {/* Hero Section - Ultimate Sale */}
      <section className="py-1 bg-gradient-to-br from-background to-muted">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center min-h-[500px]">
            {/* Left Image */}
            <div className="rounded-3xl overflow-hidden bg-gray-200 h-96 md:h-full">
              <img 
                src="https://i.pinimg.com/1200x/4f/6e/a0/4f6ea0368dff40066aa3b3ebaf37a955.jpg"
                alt="Model" 
                className="w-full h-full object-cover"
              />
            </div>

            {/* Center Content */}
            <div className="flex flex-col items-center justify-center gap-8 text-center">
              <div className="space-y-4">
                <img 
                  src="/four-women-group.jpg"
                  alt="Models" 
                  className="w-full h-24 object-cover rounded-2xl mx-auto"
                />
                <h2 className="text-5xl md:text-6xl font-bold text-balance">ULTIMATE SALE</h2>
                <p className="text-lg text-muted-foreground">NEW COLLECTION</p>
              </div>
              <button className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition">
                SHOP NOW
              </button>
            </div>

            {/* Right Image */}
            <div className="rounded-3xl overflow-hidden bg-gray-200 h-96 md:h-full">
              <img 
                src="https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/da2d3a236454761.68eca8b0d5bee.jpg"
                alt="Model" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Sale Images Below */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="rounded-2xl overflow-hidden bg-pink-200 h-52">
              <img 
                src="https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/bd2543238519685.691609924a9da.jpg"
                alt="Men" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden bg-gray-200 h-52">
              <img 
                src="https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/bab79b237720203.690650f98fbec.jpg"
                alt="Model" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden bg-gray-200 h-52">
              <img 
                src="https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/7b5585238519685.691609924b260.jpg"
                alt="Man" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Deals Section */}
      <br /><br />
      <section className="py-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6">
              <h2 className="text-4xl font-bold">Deals Of The Month</h2>
              <p className="text-muted-foreground text-lg">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Scelerisque duis ultrices sollicitudin aliquam sem.
              </p>
              <button className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition">
                Buy Now
              </button>

              {/* Countdown */}
              <div className="mt-12">
                <h3 className="text-2xl font-bold mb-6">Hurry, Before It's Too Late!</h3>
                <div className="flex gap-4">
                  {[
                    { value: '02', label: 'Days' },
                    { value: '06', label: 'Hr' },
                    { value: '05', label: 'Mins' },
                    { value: '30', label: 'Sec' },
                  ].map((item) => (
                    <div key={item.label} className="text-center">
                      <div className="bg-muted rounded-lg p-4 text-2xl font-mono font-bold min-w-16">
                        {item.value}
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Carousel */}
            <div className="relative">
              <div className="rounded-2xl overflow-hidden h-96 bg-gray-300 relative group">
                <img 
                  src="/woman-black-dress.png"
                  alt="Deal" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-4 bg-background p-4 rounded-lg shadow-lg">
                  <p className="text-sm text-muted-foreground">01 — Spring Sale</p>
                  <p className="text-2xl font-bold">30% OFF</p>
                </div>
              </div>

              {/* Navigation Dots */}
              <div className="flex justify-center gap-2 mt-4">
                {[0, 1].map((i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentDeal(i)}
                    className={`w-3 h-3 rounded-full transition ${
                      currentDeal === i ? 'bg-primary' : 'bg-border'
                    }`}
                  />
                ))}
              </div>

              {/* Navigation Arrows */}
              <div className="flex justify-center gap-4 mt-4">
                <button className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-muted transition">
                  <ChevronLeft size={20} />
                </button>
                <button className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-muted transition">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
        <br /><br /><br /><br />
      </section>

      {/* Features Section */}
      <section className="py-16 border-b border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <button className="mx-auto block px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition mb-16">
            View More
          </button>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="text-center space-y-3">
                <div className="text-4xl">{feature.icon}</div>
                <h3 className="font-bold text-lg">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram Section */}
      <section className="py-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12 space-y-4">
            <h2 className="text-4xl font-bold">Follow Us On Instagram</h2>
            <p className="text-muted-foreground text-lg">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Scelerisque duis ultrices sollicitudin aliquam sem.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="rounded-lg overflow-hidden h-40 bg-gray-200">
                <img 
                  src={`/instagram-post.png?height=200&width=200&query=instagram post ${i}`}
                  alt={`Instagram ${i}`} 
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}

      {/* New Arrivals Section */}
      <section className="py-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12 space-y-4">
            <h2 className="text-4xl font-bold">New Arrivals</h2>
            <p className="text-muted-foreground text-lg">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-2 rounded-lg font-medium transition ${
                  activeCategory === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="group cursor-pointer">
                <div className="rounded-xl overflow-hidden h-64 bg-gray-200 mb-4 relative">
                  <img 
                    src={product.image || "/placeholder.svg"}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <span className="absolute top-3 right-3 bg-red-400 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {product.status}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg">{product.name}</h3>
                      <p className="text-muted-foreground text-sm">{product.brand}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} className="fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">{product.reviews} Customer Reviews</p>
                  <p className="text-xl font-bold text-primary">{product.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <br /><br />
        <div className='flex justify-center text-7xl font-bold'>What other says...</div>
        <br /><br /> 
        <AnimatedTestimonials testimonials={testimonials} autoplay/>
      <br /><br />
      {/* Newsletter Section */}
      <section className="py-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            {/* Left Image */}
            <div className="hidden md:block rounded-2xl overflow-hidden h-96 bg-gray-200">
              <img 
                src="/man-in-yellow-coat.jpg"
                alt="Man" 
                className="w-full h-full object-cover"
              />
            </div>

            {/* Center Form */}
            <div className="space-y-6 text-center">
              <h2 className="text-4xl font-bold">Subscribe To Our Newsletter</h2>
              <p className="text-muted-foreground">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              </p>
              <div className="space-y-4">
                <input
                  type="email"
                  placeholder="michael@ymail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition">
                  Subscribe Now
                </button>
              </div>
            </div>

            {/* Right Image */}
            <div className="hidden md:block rounded-2xl overflow-hidden h-96 bg-gray-200">
              <img 
                src="/woman-in-gray-jacket.jpg"
                alt="Woman" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/50 border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-2xl font-bold mb-4">Kyroxi</h3>
            </div>
            <div className="flex justify-center gap-8 text-muted-foreground">
              <a href="#" className="hover:text-foreground transition">Support Center</a>
              <a href="#" className="hover:text-foreground transition">Invoicing</a>
              <a href="#" className="hover:text-foreground transition">Contract</a>
            </div>
            <div className="flex justify-end gap-8 text-muted-foreground">
              <a href="#" className="hover:text-foreground transition">Careers</a>
              <a href="#" className="hover:text-foreground transition">Blog</a>
              <a href="#" className="hover:text-foreground transition">FAQ,s</a>
            </div>
          </div>
          <div className="border-t border-border pt-8 text-center text-muted-foreground text-sm">
            <p>Copyright © 2022 Xpro . All Rights Reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
