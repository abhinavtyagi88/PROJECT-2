'use client'
import React from 'react'
import {useAuth} from "@/context/Authcontext"
import { CircleUser, ShoppingCart } from 'lucide-react'
const Navbar = () => {
    const { user } = useAuth()
  return (
    <div>
      <nav className="border-b border-border sticky top-0 bg-background/95 backdrop-blur z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Kyroxi</h1>
          <div className="hidden md:flex gap-8 items-center">
            <a href="#" className="hover:text-primary transition">Home</a>
            <a href="#" className="hover:text-primary transition">Deals</a>
            <a href="/new-arrivals" className="hover:text-primary transition">New Arrivals</a>
            <a href="#" className="hover:text-primary transition">Packages</a>
          </div>
         {!user && <div className="flex gap-4">
            <a href="/auth/signin" className="hover:text-primary transition">
              <button className="px-4 py-2 hover:bg-muted rounded-lg transition">Sign In</button>
            </a>
            <a href="/auth/signup" className="hover:text-primary transition">
                <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition">Sign Up</button>
            </a>
        </div>}

        {user &&
             <div className='flex gap-4'>
                 {user?.role==='user' &&<ShoppingCart className='h-12'/>}
                 <CircleUser className='h-12'/>
             </div>
        }




        </div>
      </nav>
    </div>
  )
}

export default Navbar
