import React from 'react'
import { Link } from 'react-router-dom'

const Sidebar = () => {
  return (
    <div>
      <ul>
        <li><Link to={"/dashboard"} href="">Dashboard</Link></li>
        <li><Link to={"/event"} href="">Event</Link></li>
        <li><Link to={"/guest"} href="">Guest</Link></li>
        <li><Link to={"/transaction"} href="">/Transaction</Link></li>
      </ul>
    </div>
  )
}

export default Sidebar
