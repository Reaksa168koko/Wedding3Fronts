import React from 'react'
import Sidebar from '../Feature/Layout/Sidebar'
import { Outlet } from 'react-router-dom'

const Mainlayout = () => {
  return (
    <div className='flex'>
      <Sidebar/>
      <Outlet/>
    </div>
  )
}

export default Mainlayout
