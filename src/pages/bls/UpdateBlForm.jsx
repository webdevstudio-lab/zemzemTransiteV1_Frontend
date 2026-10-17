import React, { useState } from "react";
import Select from "react-select";
import countries from "world-countries";
import { Package, Hash, Globe, User, Ship, AlertTriangle } from "lucide-react";
import API from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import toast from "react-hot-toast";

const TRANSPORTEURS = [
  { value: "MSC", label: "MSC – Mediterranean Shipping Company" },
  { value: "MAERSK", label: "Maersk Line" },
  { value: "CMA CGM", label: "CMA CGM" },
  { value: "COSCO", label: "COSCO Shipping" },
  { value: "EVERGREEN", label: "Evergreen Marine" },
  { value: "HAPAG-LLOYD", label: "Hapag-Lloyd" },
  { value: "ONE", label: "ONE – Ocean Network Express" },
  { value: "YANG MING", label: "Yang Ming Marine" },
  { value: "HMM", label: "HMM – Hyundai Merchant Marine" },
  { value: "PIL", label: "PIL – Pacific International Lines" },
  { value: "ARKAS", label: "Arkas Line" },
  { value: "GRIMALDI", label: "Grimaldi Lines" },
  { value: "DELMAS", label: "Delmas" },
  { value: "AFRICA EXPRESS", label: "Africa Express Line" },
  { value: "SAFMARINE", label: "Safmarine" },
  { value: "MARFRET", label: "Marfret" },
  { value: "TROPICAL SHIPPING", label: "Tropical Shipping" },
  { value: "SEABOARD MARINE", label: "Seaboard Marine" },
  { value: "KING OCEAN", label: "King Ocean Services" },
  { value: "AUTRE", label: "Autre transporteur" },
];

const UpdateBlForm = ({ bl, clients, onCancel, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    numBl: bl?.numBl || "",
    numDeConteneur: bl?.numDeConteneur || "",
    contenance: bl?.contenance || "",
    nbrDeConteneur: bl?.nbrDeConteneur || 0,
    paysDorigine: bl?.paysDorigine || "",
    typeDeConteneur: bl?.typeDeConteneur || "40",
    numDeclaration: bl?.numDeclaration || "",
    id_client: bl?.id_client?._id || bl?.id_client || "",
    nomTransporteur: bl?.nomTransporteur || "", // ✅ NOUVEAU
  });

  const countryOptions = countries.map((c) => ({
    value: c.name.common,
    label: (
      <div className="flex items-center gap-2">
        <span className="text-lg">{c.flag}</span>
        <span className="text-sm font-medium text-slate-600">
          {c.name.common}
        </span>
      </div>
    ),
  }));

  // --- Changement de client sur un BL déjà facturé ---
  const userDataRaw = localStorage.getItem("_appTransit_user");
  const userRole = userDataRaw ? JSON.parse(userDataRaw)?.role : null;
  const clientInitial = bl?.id_client?._id || bl?.id_client || "";
  const estFacture =
    bl?.etatBl === "Facturé" || Number(bl?.montantFacturer || 0) > 0;
  const clientModifie =
    formData.id_client && String(formData.id_client) !== String(clientInitial);
  const formatMontant = (v) =>
    Number(v || 0).toLocaleString("fr-FR", { maximumFractionDigits: 0 });

  const clientOptions = clients.map((c) => ({
    value: c._id,
    label: c.nom || c.nomComplet || "Client sans nom",
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    toast.dismiss();

    if (clientModifie && estFacture) {
      if (userRole !== "admin") {
        toast.error(
          "Seul un administrateur peut changer le client d'un BL facturé.",
        );
        return;
      }
      const nouveauNom =
        clientOptions.find((o) => o.value === formData.id_client)?.label ||
        "le nouveau client";
      const ok = window.confirm(
        `Ce BL est facturé (${formatMontant(bl.montantFacturer)} MRU).\n\n` +
          `Le montant sera restitué à ${bl.id_client?.nom || "l'ancien client"} ` +
          `et débité à ${nouveauNom} (factures extra liées comprises).\n\nConfirmer ?`,
      );
      if (!ok) return;
    }

    try {
      setLoading(true);
      const url = API_PATHS.BLS.UPDATE_BL.replace(":id", bl._id);
      await API.patch(url, formData);

      toast.success("Dossier mis à jour avec succès");
      if (onSuccess) onSuccess();
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || err.message || "Erreur de mise à jour";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const selectStyle = {
    control: (base, state) => ({
      ...base,
      borderRadius: "12px",
      padding: "2px 6px",
      backgroundColor: "#f8fafc",
      border: state.isFocused ? "1px solid #EF233C" : "1px solid #f1f5f9",
      boxShadow: "none",
      fontSize: "14px",
      "&:hover": { border: "1px solid #cbd5e1" },
    }),
    placeholder: (base) => ({ ...base, color: "#94a3b8", fontWeight: "500" }),
    menu: (base) => ({
      ...base,
      borderRadius: "12px",
      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)",
      padding: "4px",
      zIndex: 9999,
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#EF233C"
        : state.isFocused
          ? "#fff1f2"
          : "transparent",
      color: state.isSelected ? "white" : "#475569",
      borderRadius: "8px",
      margin: "2px 0",
      cursor: "pointer",
    }),
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-2">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* SECTION CLIENT & NUMERO BL */}
        <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
              <User size={14} /> Client Propriétaire
            </label>
            <Select
              styles={selectStyle}
              options={clientOptions}
              defaultValue={clientOptions.find(
                (o) => o.value === formData.id_client,
              )}
              onChange={(opt) =>
                setFormData({ ...formData, id_client: opt ? opt.value : "" })
              }
              placeholder="Changer le propriétaire..."
              isSearchable
            />
            {clientModifie && estFacture && (
              <div className="flex items-start gap-2 p-3 mt-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-700">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>
                  BL facturé : {formatMontant(bl.montantFacturer)} MRU seront
                  restitués à l'ancien client et débités au nouveau.
                  {userRole !== "admin" && " (Réservé à l'administrateur)"}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
              <Hash size={14} /> Numéro de BL
            </label>
            <input
              required
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all"
              value={formData.numBl}
              onChange={(e) =>
                setFormData({ ...formData, numBl: e.target.value })
              }
            />
          </div>
        </div>

        {/* LOGISTIQUE */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
            <Package size={14} /> N° Conteneur
          </label>
          <input
            required
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold text-slate-700 focus:bg-white focus:border-red-500 outline-none transition-all"
            value={formData.numDeConteneur}
            onChange={(e) =>
              setFormData({ ...formData, numDeConteneur: e.target.value })
            }
          />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-1">
            Nombre de Conteneurs
          </label>
          <input
            required
            type="number"
            min="0"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold text-slate-700 focus:bg-white focus:border-red-500 outline-none transition-all"
            value={formData.nbrDeConteneur}
            onChange={(e) =>
              setFormData({ ...formData, nbrDeConteneur: e.target.value })
            }
          />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
            Type de Format
          </label>
          <select
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:border-red-500"
            value={formData.typeDeConteneur}
            onChange={(e) =>
              setFormData({ ...formData, typeDeConteneur: e.target.value })
            }
          >
            <option value="20">20 Pieds (Standard)</option>
            <option value="40">40 Pieds (HC/Standard)</option>
            <option value="45">45 Pieds</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
            <Globe size={14} /> Pays d'Origine
          </label>
          <Select
            styles={selectStyle}
            options={countryOptions}
            defaultValue={countryOptions.find(
              (o) => o.value === formData.paysDorigine,
            )}
            onChange={(opt) =>
              setFormData({ ...formData, paysDorigine: opt ? opt.value : "" })
            }
          />
        </div>

        {/* ✅ NOUVEAU : Transporteur */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
            <Ship size={14} /> Transporteur / Compagnie Maritime
          </label>
          <Select
            styles={selectStyle}
            options={TRANSPORTEURS}
            defaultValue={TRANSPORTEURS.find(
              (o) => o.value === formData.nomTransporteur,
            )}
            onChange={(opt) =>
              setFormData({
                ...formData,
                nomTransporteur: opt ? opt.value : "",
              })
            }
            placeholder="Sélectionner le transporteur..."
            isSearchable
          />
        </div>

        {/* DECLARATION & CONTENU */}
        <div className="col-span-2 space-y-2">
          <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
            N° Déclaration Douane
          </label>
          <input
            required
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:border-red-500"
            value={formData.numDeclaration}
            onChange={(e) =>
              setFormData({ ...formData, numDeclaration: e.target.value })
            }
          />
        </div>

        <div className="col-span-2 space-y-2">
          <label className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
            Contenance / Marchandises
          </label>
          <textarea
            rows="3"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:bg-white focus:border-red-500 transition-all resize-none"
            value={formData.contenance}
            onChange={(e) =>
              setFormData({ ...formData, contenance: e.target.value })
            }
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-2.5 bg-[#EF233C] text-white rounded-xl font-bold text-sm hover:bg-[#D90429] shadow-lg shadow-red-500/20 disabled:opacity-50 flex items-center gap-2 transition-all active:scale-95"
        >
          {loading ? (
            <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            "Enregistrer les modifications"
          )}
        </button>
      </div>
    </form>
  );
};

export default UpdateBlForm;
