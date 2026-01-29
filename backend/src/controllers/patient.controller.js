import {
    createPatientService,
    getPatientByIdService,
    getPatientByPhoneOrUhidService,
    updatePatientService,
    deletePatientService,
} from "../services/patient.service.js";

/**
 * Create patient
 */
export const createPatient = async (req, res) => {
    try {
        const patient = await createPatientService(req.body);
        return res.status(201).json({
            success: true,
            message: "Patient created successfully",
            data: patient,
        });
    } catch (err) {
        console.error("Create Patient Error:", err);
        return res.status(400).json({ success: false, message: err.message });
    }
};

/**
 * Get patient by ID
 */
export const getPatientById = async (req, res) => {
    try {
        const { id } = req.params;
        const patient = await getPatientByIdService(id);
        return res.json({ success: true, data: patient });
    } catch (err) {
        console.error("Get Patient Error:", err);
        return res.status(404).json({ success: false, message: err.message });
    }
};

/**
 * Get patient by phone (query param)
 * Example: /patients/check?phone=1234567890
 */
export const checkPatientExists = async (req, res) => {
    try {
        const { phone, uhid } = req.query;

        if (!phone && !uhid) {
            return res.status(400).json({
                success: false,
                message: "Phone or UHID is required",
            });
        }

        const patient = await getPatientByPhoneOrUhidService({ phone, uhid });

        return res.json({
            success: true,
            exists: !!patient,
            patient: patient || null,
        });
    } catch (err) {
        console.error("Check Patient Error:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * Update patient
 */
export const updatePatient = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await updatePatientService(id, req.body);

        return res.json({
            success: true,
            message: "Patient updated successfully",
            data: updated,
        });
    } catch (err) {
        console.error("Update Patient Error:", err);
        return res.status(400).json({ success: false, message: err.message });
    }
};

/**
 * Delete patient
 */
export const deletePatient = async (req, res) => {
    try {
        const { id } = req.params;
        await deletePatientService(id);

        return res.json({ success: true, message: "Patient deleted successfully" });
    } catch (err) {
        console.error("Delete Patient Error:", err);
        return res.status(400).json({ success: false, message: err.message });
    }
};
