import Head from 'next/head'
import Layout from '../components/layout'
import ChatBox from '../components/chat-box'

export default function Home() {
  return (
    <div>
      <Head>
        <title>BigCompany Inc. Operations Assistant</title>
        <meta name="description" content="BigCompany Inc. AI Operations Assistant" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Layout>
        <ChatBox />
      </Layout>
    </div>
  )
}
