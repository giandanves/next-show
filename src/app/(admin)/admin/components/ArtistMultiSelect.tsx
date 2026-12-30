"use client"

import {useEffect, useState} from "react"
import {useQuery} from "@blitzjs/rpc"
import searchArtists from "src/app/artists/queries/searchArtists"
import {ui} from "../ui"

type ArtistOption = {
  id: number
  slug: string
  displayName: string | null
}

export function ArtistMultiSelect({
  selectedIds,
  onChange,
}: {
  selectedIds: number[]
  onChange: (ids: number[]) => void
}) {
  const [query, setQuery] = useState("")
  const [debounced, setDebounced] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250)
    return () => clearTimeout(timer)
  }, [query])

  const [artists] = useQuery(searchArtists, {q: debounced || undefined})
  const options = (artists ?? []) as ArtistOption[]

  function toggle(id: number) {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((x) => x !== id))
    } else {
      onChange([...selectedIds, id])
    }
  }

  return (
    <div className={ui.label}>
      <span>Artistas</span>
      <input
        className={ui.input}
        value={query}
        placeholder="Buscar por nome ou slug"
        autoComplete="off"
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul className={ui.checkboxList}>
        {options.map((artist) => {
          const label = artist.displayName ?? artist.slug
          return (
            <li key={artist.id} className={ui.checkboxItem}>
              <label className={ui.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(artist.id)}
                  onChange={() => toggle(artist.id)}
                />
                {label}
              </label>
            </li>
          )
        })}
      </ul>
      {options.length === 0 && <span className={ui.hint}>Nenhum artista encontrado.</span>}
      {selectedIds.length === 0 && <span className={ui.hint}>Selecione pelo menos um artista.</span>}
    </div>
  )
}
