import { Outlet } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { Suspense } from 'react'
import { Loading } from './Status.jsx'

function Layout() {
  return (
    <>
      <Header />
      <main className="container">
  <Suspense fallback={<Loading />}>
    <Outlet />
  </Suspense>
</main>
      <Footer />
    </>
  )
}

export default Layout