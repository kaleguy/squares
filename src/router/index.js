import Vue from 'vue'
import Router from 'vue-router'
import FrontPage from '@/components/FrontPage'
import GridCard from '@/components/GridCard'
import MainMenu from '@/components/MainMenu'
import SubMenu from '@/components/SubMenu'
import TestCard from '@/components/TestCard'
import LevelChoice from '@/components/LevelChoice'
import Practice from '@/components/Practice'
import PracticeCards from '@/components/PracticeCards'
import FactTable from '@/components/FactTable'
import Scores from '@/components/Scores'
import GridFacts from '@/components/GridFacts'
import Help from '@/components/Help'

Vue.use(Router)

export default new Router({
  routes: [
    {
      path: '/',
      component: FrontPage
    },
    {
      // The whole table in one sitting, which the level menu's last tile
      // opens. It had a menu of its own, behind a screen that asked Steps
      // or Grid; both are gone.
      path: '/gridcard/:operator',
      component: GridCard
    },
    {
      // The board opened on the facts this sitting has missed rather than
      // on a new timed round: a review keeps that list and a round starts
      // it again, so the way in says which it is.
      path: '/gridcard/:operator/review',
      component: GridCard
    },
    {
      path: '/gridfacts/:operator',
      component: GridFacts
    },
    {
      path: '/main/',
      component: MainMenu
    },
    {
      path: '/help',
      component: Help
    },
    {
      path: '/menu/:operator',
      component: SubMenu
    },
    {
      // A level's two ways in: practice it, or take it against the clock.
      path: '/choice/:operator/:level',
      component: LevelChoice
    },
    {
      path: '/practice/:operator/:level',
      component: Practice
    },
    {
      path: '/cards/:operator/:level/:box',
      component: PracticeCards
    },
    {
      path: '/card/:operator/:level',
      component: TestCard
    },
    {
      path: '/facts/:operator/:level',
      component: FactTable
    },
    {
      path: '/scores',
      component: Scores
    },
    // Screens that have been taken out, and any other old link, land on the
    // name screen rather than on a blank page.
    {
      path: '*',
      redirect: '/'
    }
  ]
})
