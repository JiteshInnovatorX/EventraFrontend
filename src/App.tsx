import './App.css'
//import Citizen from './citizen/Citizen'
//import Vendor_reg from './vendor/Vendor_Reg'
//import Event from './event/Event'
import MainPage from './MainPage'
import {Routes, Route} from 'react-router-dom';
import Login from './Login'
import Signup from './Signup'




function App() {
  

  return (
    <>

    {/* <Vendor_reg></Vendor_reg> */}
    {/* <Citizen></Citizen> */}
    {/* <Event></Event> */}
    

    
    <Routes>
      <Route path ="/" element = {<MainPage></MainPage>}></Route>
      <Route path = "/signup" element = {<Signup></Signup>}></Route>
      <Route path  = "/login" element = {<Login></Login>}></Route>

    </Routes>
    </>
  )
}

export default App
