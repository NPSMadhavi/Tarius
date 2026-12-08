import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

export const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.PGHOST || "localhost",
        port: Number(process.env.PGPORT) || 5432,
        user: process.env.PGUSER || "postgres",
        password: process.env.PGPASSWORD || "",
        database: process.env.PGDATABASE || "tarius_technology",
      }
);

export async function initDatabase(): Promise<boolean> {
  const dbName = process.env.PGDATABASE || "tarius_technology";
  const adminPool = new Pool({
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT) || 5432,
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "",
    database: "postgres",
  });

  try {
    const dbCheck = await adminPool.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [dbName]
    );
    if (dbCheck.rowCount === 0) {
      await adminPool.query(`CREATE DATABASE "${dbName.replace(/"/g, "")}"`);
      console.log(`Created PostgreSQL database: ${dbName}`);
    }
  } catch (error) {
    console.error(
      "PostgreSQL connection failed (check PGPASSWORD in backend/.env):",
      error instanceof Error ? error.message : error
    );
    await adminPool.end();
    return false;
  }
  await adminPool.end();

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(100) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        image_url TEXT,
        display_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        model VARCHAR(255),
        category VARCHAR(120) NOT NULL DEFAULT 'Semiconductor',
        description TEXT NOT NULL,
        specs TEXT,
        image_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await pool.query(`
      ALTER TABLE products ADD COLUMN IF NOT EXISTS model VARCHAR(255);
      ALTER TABLE products ADD COLUMN IF NOT EXISTS detailed_description TEXT;
      ALTER TABLE products ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;
      ALTER TABLE products ADD COLUMN IF NOT EXISTS spec_section JSONB;
      ALTER TABLE products ADD COLUMN IF NOT EXISTS feature_section JSONB;
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS product_categories (
        name VARCHAR(120) PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS product_categories_name_lower_idx
        ON product_categories (LOWER(name));
      INSERT INTO product_categories (name)
        SELECT seed.name
        FROM (VALUES
          ('Furnace Systems'),
          ('Precision Dispensing'),
          ('Wafer Cleaning & Drying'),
          ('Process Control'),
          ('Gas & Vacuum')
        ) AS seed(name)
        WHERE NOT EXISTS (SELECT 1 FROM product_categories)
      ON CONFLICT DO NOTHING;
      INSERT INTO product_categories (name)
        SELECT DISTINCT BTRIM(category)
        FROM products
        WHERE BTRIM(category) <> ''
      ON CONFLICT DO NOTHING;
    `);

    const { rows: prodCountRows } = await pool.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM products"
    );
    if (Number(prodCountRows[0]?.count || 0) === 0) {
      await pool.query(`
        INSERT INTO products (name, model, category, description, specs, image_url) VALUES
          ('Furnace Processing Systems', 'Model 5604 / 5804', 'Furnace Systems', 'Complete four-level furnace banks for diffusion, oxidation and LPCVD, from loading station to process control.', '75-200 mm wafers, 300-1300 °C, All-inclusive per bank', '/uploads/1795604586623_Dynex_CVD-1.png'),
          ('Diffusion Furnaces', 'Horizontal Diffusion', 'Furnace Systems', 'Rugged modular cabinets for up to four heating systems, built for long-duration annealing, oxidation and thermal diffusion.', '300-1300 °C, ±0.5 °C stability, Up to 4 elements', '/uploads/1795605028033_Dynex_ATM-4.png'),
          ('Small Batch Systems', 'Compact Stack', 'Furnace Systems', 'Production-grade diffusion, oxidation and LPCVD in a compact footprint for research, pilot lines and education.', '50-200 mm wafers, Small-footprint stand-alone, Easy maintenance', '/uploads/1795605456323_smallbatch.png'),
          ('Processing Subsystems', 'Custom Subsystems', 'Furnace Systems', 'Process-specific tubes, boats, injectors and delivery systems installed on each furnace tube level.', 'Quartz & SiC, Atmospheric & LPCVD, Custom configuration', NULL),
          ('SNIPE S400 Automated Dispensing System', 'SNIPE S400', 'Precision Dispensing', 'Fully automated dual-head micro-dispensing for PCBA and advanced semiconductor packaging at up to 25000 Hz.', 'Up to 25000 Hz, ±15 µm repeatability, Dual-head with 4 sensors', '/uploads/1795664533109_SNIPE_Series.png'),
          ('SNIPE S300BT Benchtop Dispensing System', 'SNIPE S300BT', 'Precision Dispensing', 'The S400 precision and software in a benchtop unit for R&D, prototyping and small-batch production.', '1500 mm/s max speed, 300 × 300 mm travel, Benchtop footprint', '/uploads/1795664490789_SNIPE_S300BT.png'),
          ('SNIPE SJ100 Piezo Jet Valve', 'SNIPE SJ100', 'Precision Dispensing', 'Non-contact piezoelectric jet valve for ultra-fine dots and lines at up to 1000 Hz, free of air pressure drift.', 'Up to 1000 Hz, 0.08 mm min line, No contact / air', '/uploads/1795664346016_SJ100_Piezoelectric_Jet_Valve.png'),
          ('SNIPE SS100S Precision Screw Valve', 'SNIPE SS100S', 'Precision Dispensing', 'Servo-driven tungsten carbide screw valve for solder paste, conductive adhesives and high-viscosity fluids.', '0.2-100,000 cps, ±1% accuracy, Anti-ooze sucking', '/uploads/1795664392121_SSV100S_precision_screw_dispensing_valve.png'),
          ('SNIPE SS100D Dual-Cartridge Screw Valve', 'SNIPE SS100D', 'Precision Dispensing', 'Two-component dispensing with static mixing at ratios from 1:1 to 10:1 for AB adhesives and epoxies.', '1:1 to 10:1 ratio, Static mixer, ±0.5% accuracy', '/uploads/1795664371673_SS100D_Dual_Cartridge_High_Precision_Screw_Valve.png'),
          ('SNIPE SS100T Dynamic-Mixing Screw Valve', 'SNIPE SS100T', 'Precision Dispensing', 'Dual-cartridge screw valve with 600 rpm dynamic mixing for higher-volume two-component dispensing.', '600 rpm dynamic mixing, Up to 8 mL/s, 1:1 to 10:1 ratio', '/uploads/1795664469721_SS100T_Eccentric_Dual_Cartridge_Dynamic_Mixing_Precision_Screw_Valve.png'),
          ('SH-Series Horizontal Spin Rinse Dryer', 'SH-Series', 'Wafer Cleaning & Drying', 'Horizontal spin rinse dryer for 2-12 inch wafers with touchscreen PLC control and anti-static heated drying.', '2-12 inch wafers, 4.3" touchscreen PLC, Heated drying', '/uploads/1795662891978_SH-Series_Horizontal_Spin_Rinse_Dryer.png'),
          ('BS-Series Down Flow Spin Dryer', 'BS-Series', 'Wafer Cleaning & Drying', 'In-line benchtop down-flow spin dryer for 2-6 inch wafers that dries in six minutes using only power and CDA.', '2-6 inch wafers, Dries in 6 min, Power + CDA only', '/uploads/1795662913069_BS-Series_Horizontal_Spin_Dryer.png'),
          ('SV-Series Vertical Spin Rinse Dryer', 'SV-Series', 'Wafer Cleaning & Drying', 'Vertical spin rinse dryer with dual chambers for 2-12 inch wafers, PLC control and heated drying.', '2-12 inch wafers, 4.3" touchscreen PLC, Heated drying', '/uploads/1795662970214_SV-Series_Vertical_Spin_Rinse_Dryer.png'),
          ('Spray Solvent Tool (SST)', 'SST Series', 'Wafer Cleaning & Drying', 'Spray solvent processing for 50-300 mm wafers: solvent cleans, polymer and flux removal, metal lift-off and post-etch residue removal.', '50-300 mm wafers, 7" touchscreen PLC, SECS/GEM', '/uploads/1795663042612_Spray_Solvent_Tool__SST_.png'),
          ('ASTRA Control System', 'ASTRA', 'Process Control', 'Touch-screen control of every diffusion and LPCVD furnace parameter, with data logging and full safety interlocks.', '±0.1 °C resolution, Per-tube microcomputer, Retrofits most furnaces', '/uploads/1795605137796_Astracontrol1.png'),
          ('VTC17 Bubbler Temperature Controller', 'VTC17', 'Process Control', 'Stand-alone liquid source temperature controller with fast PID response and an exchangeable PT100 probe.', '15-50 °C, 0.05 °C resolution, Ethernet Modbus', '/uploads/1795662441202_VC17_1.png'),
          ('Gas Systems', 'Gas Boxes & Panels', 'Gas & Vacuum', 'Process-specific gas trains for diffusion, oxidation and LPCVD, built and helium leak tested in the Tarius cleanroom.', 'MFC or rotameter, Vacuum leak tested, Custom manifolds', '/uploads/1795662160769_Gas_Systems.png'),
          ('Source & Pump Cabinets', 'Integrated Cabinets', 'Gas & Vacuum', 'Compact footprint source gas and vacuum pump cabinets; standard or custom systems available as retrofits.', 'Cleanroom-assembled, Various exhaust options, Vacuum systems', '/uploads/1795606247871_sourcecabinet.png'),
          ('Liquid Source Delivery Systems', 'Vapour & Bubbler', 'Gas & Vacuum', 'Vapour-bubbler and vapour-phase delivery with temperature-controlled ampoules for repeatable doping and TEOS processes.', 'Quartz or SS ampoules, POCl3, BBr3, TEOS, High-viscosity grade', NULL),
          ('RCH Steamer™ for Wet Oxidation', 'RCH Steamer', 'Gas & Vacuum', 'Ultra-high purity steam for wet oxidation and steam anneal from DI water alone. No hydrogen required.', 'No hydrogen, Up to 60 slm, 100% cleanroom grade', '/uploads/1795662315375_rasirc_steamer_02.png'),
          ('Specialised Gas & Vacuum Systems', 'Custom Assemblies', 'Gas & Vacuum', 'Custom gas and vacuum assemblies engineered, welded and tested to your schematics.', 'Semi-custom engineering, Built to schematics, Vacuum-capable', NULL);
      `);
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contact_inquiries (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        company VARCHAR(255),
        phone VARCHAR(80),
        message TEXT NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'new',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS attachment_name TEXT;
      ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS attachment_url TEXT;
      ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS attachment_mime_type TEXT;
      ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS attachment_size BIGINT;
      ALTER TABLE contact_inquiries ADD COLUMN IF NOT EXISTS attachment_content BYTEA;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS subscribers (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const { rows } = await pool.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM services"
    );

    if (Number(rows[0]?.count || 0) === 0) {
      await pool.query(`
        INSERT INTO services (slug, title, description, display_order) VALUES
          ('design', 'Design', 'Engineering design solutions tailored to specific equipment and process requirements.', 1),
          ('manufacture', 'Manufacture', 'Manufacturing high-quality semiconductor and solar equipment with precision and reliability.', 2),
          ('fabrication', 'Fabrication & Assembly', 'Precision fabrication and assembly of equipment to meet technical specifications.', 3),
          ('spare-parts', 'Spare Parts & Consumables', 'Supplying essential components and consumables to ensure smooth equipment operation.', 4),
          ('installation', 'Installation', 'Professional equipment installation and setup for reliable performance.', 5),
          ('process-consultation', 'Process Consultation', 'Providing technical guidance to improve process efficiency and performance.', 6),
          ('field-service', 'Field Service', 'On-site troubleshooting, maintenance, and repair to minimize equipment downtime.', 7),
          ('gas-vacuum', 'Science-Based Gas & Vacuum Systems', 'Specialized gas and vacuum system assembly and equipment solutions for precise process requirements.', 8);
      `);
    }

    console.log("PostgreSQL connected and tables initialized.");
    return true;
  } catch (error) {
    console.error(
      "PostgreSQL initialization skipped/failed (check PGPASSWORD in backend/.env):",
      error instanceof Error ? error.message : error
    );
    return false;
  }
}
