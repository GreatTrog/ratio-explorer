import { NavLink, Route, Routes } from 'react-router-dom'
import RecipeKitchen from './RecipeKitchen'
import DesignStudio from './DesignStudio'

export default function Apply() {
  return (
    <div className="space-y-5">
      <nav aria-label="Apply activities" className="flex flex-wrap items-center gap-2 border-b border-slate-200">
        <span className="eyebrow mr-2 hidden sm:block">Apply</span>
        <NavLink className="activity-link" end to="/apply">Recipe Kitchen</NavLink>
        <NavLink className="activity-link" to="/apply/design-studio">Design Studio</NavLink>
      </nav>
      <Routes>
        <Route index element={<RecipeKitchen />} />
        <Route path="design-studio" element={<DesignStudio />} />
      </Routes>
    </div>
  )
}
