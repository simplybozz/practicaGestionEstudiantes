//Angel De la Cruz, 2023-1761

//OperationResult: modelo de respuesta estándar
class OperationResult {
    constructor(success, message, data = null) {
      this.success = success;
      this.message = message;
      this.data = data;
    }
    static ok(message = "OK", data = null) {
      return new OperationResult(true, message, data);
    }
    static fail(message = "Error", data = null) {
      return new OperationResult(false, message, data);
    }
  }
  
  

  //Clase base Student (abstracción)
  class Student {
    constructor(id, name) {
      this.id = id;
      this.name = name;
      this.type = "GENERIC";
      this.grades = {
        exams: [],    
        practices: [], 
      };
    }
  
    addGrade(kind, value) {
      if (kind !== "exam" && kind !== "practice") {
        return OperationResult.fail("Tipo de calificación inválido. Use 'exam' o 'practice'.");
      }
      const v = Number(value);
      if (!Number.isFinite(v) || v < 0 || v > 100) {
        return OperationResult.fail("La nota debe ser un número entre 0 y 100.");
      }
      if (kind === "exam") this.grades.exams.push(v);
      if (kind === "practice") this.grades.practices.push(v);
      return OperationResult.ok(`Calificación registrada: ${kind}=${v}`);
    }
  
    avg(arr) {
      return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    }
  


    //Polimorfismo:
    finalGrade() {
      const ex = this.avg(this.grades.exams);
      const pr = this.avg(this.grades.practices);
      return ex * 0.6 + pr * 0.4;
    }
  
    toRow() {
      return {
        id: this.id,
        nombre: this.name,
        tipo: this.type,
        exámenes: this.grades.exams.join(", ") || "-",
        prácticas: this.grades.practices.join(", ") || "-",
        final: this.finalGrade().toFixed(2),
        estado: this.finalGrade() >= 70 ? "APROBADO" : "REPROBADO",
      };
    }
  }
  
  class PresentialStudent extends Student {
    constructor(id, name) {
      super(id, name);
      this.type = "PRESENCIAL";
    }
    finalGrade() {
      const ex = this.avg(this.grades.exams);
      const pr = this.avg(this.grades.practices);
      return ex * 0.7 + pr * 0.3;
    }
  }
  
  class DistanceStudent extends Student {
    constructor(id, name) {
      super(id, name);
      this.type = "DISTANCIA";
    }
    finalGrade() {
      const ex = this.avg(this.grades.exams);
      const pr = this.avg(this.grades.practices);
      return ex * 0.5 + pr * 0.5;
    }
  }
  


  //Group
  class Group {
    constructor(code) {
      this.code = code;     
      this.students = [];     
    }
  
    findStudentById(id) {
      return this.students.find(s => s.id === id) || null;
    }
  
    addStudent(student) {
      if (this.findStudentById(student.id)) {
        return OperationResult.fail(`Ya existe un estudiante con ID '${student.id}' en el grupo ${this.code}.`);
      }
      this.students.push(student);
      return OperationResult.ok(`Estudiante agregado al grupo ${this.code}.`, student);
    }
  
    listGrades() {
      const rows = this.students.map(s => s.toRow());
      return OperationResult.ok(`Listado de calificaciones del grupo ${this.code}.`, rows);
    }
  
    passPercentage() {
      if (this.students.length === 0) {
        return OperationResult.ok(`Grupo ${this.code} sin estudiantes.`, { porcentaje: 0, aprobados: 0, total: 0 });
      }
      const aprobados = this.students.filter(s => s.finalGrade() >= 70).length;
      const total = this.students.length;
      const porcentaje = (aprobados / total) * 100;
      return OperationResult.ok(
        `Porcentaje de aprobados en ${this.code}: ${porcentaje.toFixed(2)}%`,
        { porcentaje, aprobados, total }
      );
    }
  }
  


  //Subject
  class Subject {
    constructor(code, name) {
      this.code = code;    
      this.name = name;    
      this.groups = [];    
    }
  
    findGroup(code) {
      return this.groups.find(g => g.code === code) || null;
    }
  
    ensureGroup(code) {
      let g = this.findGroup(code);
      if (!g) {
        g = new Group(code);
        this.groups.push(g);
      }
      return g;
    }
  }
  

  
  //Teacher
  class Teacher {
    constructor(id, name) {
      this.id = id;
      this.name = name;
      this.subjects = [];
    }
  
    findSubject(code) {
      return this.subjects.find(s => s.code === code) || null;
    }
  
    ensureSubject(code, nameIfNew = code) {
      let s = this.findSubject(code);
      if (!s) {
        s = new Subject(code, nameIfNew);
        this.subjects.push(s);
      }
      return s;
    }
  }
  


  //UniversityApp
  class UniversityApp {
    constructor() {
      this.teachers = [];
    }
  
    // ===== Utilidades =====
    findTeacher(id) {
      return this.teachers.find(t => t.id === id) || null;
    }
    ensureTeacher(id, nameIfNew = id) {
      let t = this.findTeacher(id);
      if (!t) {
        t = new Teacher(id, nameIfNew);
        this.teachers.push(t);
      }
      return t;
    }
  

    // ===== Funcionalidades pedidas =====
    addStudent({ teacherId, teacherName, subjectCode, subjectName, groupCode, studentId, studentName, studentType }) {
      if (!teacherId || !subjectCode || !groupCode || !studentId || !studentName || !studentType) {
        return OperationResult.fail("Datos incompletos para agregar estudiante.");
      }
      const teacher = this.ensureTeacher(teacherId, teacherName);
      const subject = teacher.ensureSubject(subjectCode, subjectName);
      const group = subject.ensureGroup(groupCode);
  
      let student;
      if (studentType.toUpperCase() === "PRESENCIAL") {
        student = new PresentialStudent(studentId, studentName);
      } else if (studentType.toUpperCase() === "DISTANCIA") {
        student = new DistanceStudent(studentId, studentName);
      } else {
        return OperationResult.fail("Tipo de estudiante inválido. Use 'PRESENCIAL' o 'DISTANCIA'.");
      }
      return group.addStudent(student);
    }
  
    registerGrade({ teacherId, subjectCode, groupCode, studentId, gradeType, value }) {
      const teacher = this.findTeacher(teacherId);
      if (!teacher) return OperationResult.fail("Docente no encontrado.");
      const subject = teacher.findSubject(subjectCode);
      if (!subject) return OperationResult.fail("Asignatura no encontrada.");
      const group = subject.findGroup(groupCode);
      if (!group) return OperationResult.fail("Grupo no encontrado.");
      const student = group.findStudentById(studentId);
      if (!student) return OperationResult.fail("Estudiante no encontrado en el grupo.");
  
      return student.addGrade(gradeType, value);
    }

    listGradesByGroup({ teacherId, subjectCode, groupCode }) {
      const teacher = this.findTeacher(teacherId);
      if (!teacher) return OperationResult.fail("Docente no encontrado.");
      const subject = teacher.findSubject(subjectCode);
      if (!subject) return OperationResult.fail("Asignatura no encontrada.");
      const group = subject.findGroup(groupCode);
      if (!group) return OperationResult.fail("Grupo no encontrado.");
      return group.listGrades();
    }

    passPercentageByGroup({ teacherId, subjectCode, groupCode }) {
      const teacher = this.findTeacher(teacherId);
      if (!teacher) return OperationResult.fail("Docente no encontrado.");
      const subject = teacher.findSubject(subjectCode);
      if (!subject) return OperationResult.fail("Asignatura no encontrada.");
      const group = subject.findGroup(groupCode);
      if (!group) return OperationResult.fail("Grupo no encontrado.");
      return group.passPercentage();
    }
  
    seedDemoData() {
      const t = this.ensureTeacher("T-001", "Prof. Ramírez");
      const s = t.ensureSubject("EDAT-101", "Estructura de Datos");
      const g1 = s.ensureGroup("G1");
      const g2 = s.ensureGroup("G2");
  
      const a = new PresentialStudent("E-01", "Ana Pérez");
      const b = new PresentialStudent("E-02", "Luis Díaz");
      const c = new DistanceStudent("E-03", "María Gómez");
      const d = new DistanceStudent("E-04", "Juan Soto");
  
      g1.addStudent(a);
      g1.addStudent(b);
      g2.addStudent(c);
      g2.addStudent(d);
  
      a.addGrade("exam", 80);
      a.addGrade("practice", 75);
      b.addGrade("exam", 65);
      b.addGrade("practice", 70);
      c.addGrade("exam", 90);
      c.addGrade("practice", 88);
      d.addGrade("exam", 55);
      d.addGrade("practice", 60);
  
      return OperationResult.ok("Datos de ejemplo cargados.");
    }
  }
  


  const readline = require("readline");
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  function ask(q) {
    return new Promise((resolve) => rl.question(q, (ans) => resolve(ans.trim())));
  }
  
  function printTable(rows) {
    if (!rows || !rows.length) {
      console.log(" (sin datos)");
      return;
    }

    const headers = Object.keys(rows[0]);
    const widths = headers.map(h => Math.max(h.length, ...rows.map(r => String(r[h]).length)) + 2);
    const line = () => console.log("+" + widths.map(w => "-".repeat(w + 1)).join("+") + "+");
    const rowPrint = (obj) => {
      const cells = headers.map((h, i) => {
        const txt = String(obj[h]);
        const pad = " ".repeat(widths[i] - txt.length);
        return ` ${txt}${pad} `;
      }).join("|");
      console.log("|" + cells + "|");
    };
  
    line();
    rowPrint(Object.fromEntries(headers.map(h => [h, h])));
    line();
    rows.forEach(r => rowPrint(r));
    line();
  }
  
  async function main() {
    const app = new UniversityApp();
  
    console.clear();
    console.log("==============================================");
    console.log("  Gestión de Estudiantes por Asignatura (CLI) ");
    console.log("==============================================\n");
  
    let running = true;
  
    while (running) {
      console.log("\nMenú:");
      console.log("[1] Agregar estudiante a un grupo");
      console.log("[2] Registrar calificación (examen/práctica)");
      console.log("[3] Mostrar listado de calificaciones por grupo");
      console.log("[4] Calcular % de aprobados por grupo");
      console.log("[5] Cargar datos de ejemplo");
      console.log("[0] Salir");
  
      const op = await ask("\nSeleccione una opción: ");
  
      try {
        switch (op) {
          case "1": {
            console.log("\n== Agregar estudiante ==");
            const teacherId = await ask("ID Docente (ej. T-001): ");
            const teacherName = await ask("Nombre Docente (si es nuevo): ");
            const subjectCode = await ask("Código Asignatura (ej. EDAT-101): ");
            const subjectName = await ask("Nombre Asignatura (si es nueva): ");
            const groupCode = await ask("Código Grupo (ej. G1): ");
            const studentId = await ask("ID Estudiante: ");
            const studentName = await ask("Nombre Estudiante: ");
            const studentType = await ask("Tipo (PRESENCIAL/DISTANCIA): ");
  
            const res = app.addStudent({
              teacherId, teacherName, subjectCode, subjectName, groupCode,
              studentId, studentName, studentType
            });
            console.log(res.success ? `✔ ${res.message}` : `✖ ${res.message}`);
            break;
          }
          case "2": {
            console.log("\n== Registrar calificación ==");
            const teacherId = await ask("ID Docente: ");
            const subjectCode = await ask("Código Asignatura: ");
            const groupCode = await ask("Código Grupo: ");
            const studentId = await ask("ID Estudiante: ");
            const kind = await ask("Tipo (exam/practice): ");
            const val = await ask("Nota (0..100): ");
            const res = app.registerGrade({
              teacherId,
              subjectCode,
              groupCode,
              studentId,
              gradeType: kind.toLowerCase(),
              value: Number(val)
            });
            console.log(res.success ? `✔ ${res.message}` : `✖ ${res.message}`);
            break;
          }
          case "3": {
            console.log("\n== Listado por grupo ==");
            const teacherId = await ask("ID Docente: ");
            const subjectCode = await ask("Código Asignatura: ");
            const groupCode = await ask("Código Grupo: ");
            const res = app.listGradesByGroup({ teacherId, subjectCode, groupCode });
            if (res.success) {
              console.log(`✔ ${res.message}`);
              printTable(res.data);
            } else {
              console.log(`✖ ${res.message}`);
            }
            break;
          }
          case "4": {
            console.log("\n== % Aprobados por grupo ==");
            const teacherId = await ask("ID Docente: ");
            const subjectCode = await ask("Código Asignatura: ");
            const groupCode = await ask("Código Grupo: ");
            const res = app.passPercentageByGroup({ teacherId, subjectCode, groupCode });
            if (res.success) {
              const { porcentaje, aprobados, total } = res.data;
              console.log(`✔ ${res.message}`);
              console.log(`Aprobados: ${aprobados}/${total} (${porcentaje.toFixed(2)}%)`);
            } else {
              console.log(`✖ ${res.message}`);
            }
            break;
          }
          case "5": {
            const res = app.seedDemoData();
            console.log(res.success ? `✔ ${res.message}` : `✖ ${res.message}`);
            break;
          }
          case "0":
            running = false;
            break;
          default:
            console.log("Opción inválida.");
        }
      } catch (err) {
        console.log("✖ Error inesperado:", err.message || err);
      }
    }

    console.log("\n¡Gracias por usar el sistema!");
    rl.close();
}
  
main();