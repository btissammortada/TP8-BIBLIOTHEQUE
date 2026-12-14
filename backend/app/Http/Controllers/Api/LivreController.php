<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Livre;
use Illuminate\Http\Request;

class LivreController extends Controller
{
    // 1. Afficher tous les livres
    public function index()
    {
        $livres = Livre::select(
            'id',
            'titre',
            'auteur',
            'prix',
            'quantite'
        )->get();

        return response()->json($livres, 200);
    }

    // 2. Afficher un livre par son identifiant
    public function show(Livre $livre)
    {
        return response()->json([
            'data' => $livre->only([
                'id',
                'titre',
                'auteur',
                'prix',
                'quantite'
            ])
        ], 200);
    }

    // 3. Ajouter un nouveau livre
    public function store(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'auteur' => 'required|string|max:150',
            'prix' => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:0',
        ]);

        $livre = Livre::create($validated);

        return response()->json([
            'message' => 'Livre ajouté avec succès',
            'data' => $livre->only([
                'id',
                'titre',
                'auteur',
                'prix',
                'quantite'
            ])
        ], 201);
    }

    
// 4. Modifier un livre (PUT complet et PATCH partiel)
public function update(Request $request, Livre $livre)
{
    if ($request->isMethod('put')) {
        // PUT : tous les champs sont obligatoires
        $rules = [
            'titre' => 'required|string|max:255',
            'auteur' => 'required|string|max:150',
            'prix' => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:0',
        ];
    } else {
        // PATCH : seuls les champs transmis sont validés
        $rules = [
            'titre' => 'sometimes|required|string|max:255',
            'auteur' => 'sometimes|required|string|max:150',
            'prix' => 'sometimes|required|numeric|min:0',
            'quantite' => 'sometimes|required|integer|min:0',
        ];
    }

    $validated = $request->validate($rules);

    $livre->update($validated);

    return response()->json([
        'message' => 'Livre modifié avec succès',
        'data' => $livre->only([
            'id',
            'titre',
            'auteur',
            'prix',
            'quantite'
        ])
    ], 200);
}


    // 5. Supprimer un livre
    public function destroy(Livre $livre)
    {
        $livre->delete();

        return response()->json([
            'message' => 'Livre supprimé avec succès'
        ], 200);
    }

}
