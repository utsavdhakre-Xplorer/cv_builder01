
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import ResumeLoading from './components/animations/ResumeLoading';

import AuthPage from './pages/AuthPage';
import CvBuilder from './pages/CvBuilder';
import Dashboard from './pages/Dashboard';
import CoverLetterBuilder from './pages/CoverLetterBuilder';
import PublicCvView from './pages/PublicCvView';
import { useState } from 'react';
// import API

function App() {

  const [globalLoading, setGlobalLoading] = useState(false)
 

  return (
    <BrowserRouter>
     <div className='app-scale'>
      {globalLoading && (
        <ResumeLoading/>
        )}
      <Routes>
       
        <Route path='/' element={<AuthPage setGlobalLoading={setGlobalLoading}/>}/>
        <Route path='/builder' element={<CvBuilder setGlobalLoading={setGlobalLoading}/>}/>
        
        <Route path="/dashboard" element={<Dashboard setGlobalLoading={setGlobalLoading}/>} /> 
        <Route path="/cover-letter" element={<CoverLetterBuilder />} />
        <Route path="/cv/share/:publicId" element={<PublicCvView />} />
      </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;



