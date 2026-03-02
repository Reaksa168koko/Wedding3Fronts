import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from '../Feature/Auth/Page/Login'
import Register from '../Feature/Auth/Page/Register'
import Mainlayout from './Mainlayout'
import EventsCard from '../Feature/Evenets/Components/EventsCard'
import VerifyOtp from '../Feature/Auth/Page/VerifyOtp'
import DasboardCard from '../Feature/Dashboard/components/DasboardCard'
import GuestsCard from '../Feature/Guests/Components/GuestsCard'
import TransactionCard from '../Feature/transactions/Components/TransactionCard'

const AppRoute = () => {
  return (
    <div>
        <BrowserRouter>
            <Routes>
              <Route path='/' element={<Login/>}/>
              <Route path='/register' element={<Register/>}/>
              <Route path='/verifyOtp' element={<VerifyOtp/>}/>
              <Route element={<Mainlayout/>}/>
                <Route path='/event' element={<EventsCard/>}/>
                <Route path='/dashboard' element={<DasboardCard/>}/>
                <Route path='/guest' element={<GuestsCard/>}/>
                <Route path='/transaction' element={<TransactionCard/>}/>
                <Route path='/dashboard' element={<DasboardCard/>}/>
              <Route/>
            </Routes>
        </BrowserRouter>
    </div>
  )
}

export default AppRoute
