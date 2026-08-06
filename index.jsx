import React, { useState, useEffect, useRef } from 'react';
import { 
  Printer, 
  Users, 
  Settings, 
  Plus, 
  Edit2, 
  Trash2, 
  Award, 
  BookOpen, 
  ChevronLeft,
  Save,
  X,
  Upload,
  Image as ImageIcon,
  Download
} from 'lucide-react';

const initialStudents = [
  { id: 1, name: 'นายสมชาย รักเรียน', type: 'participation', level: 'ปวช.', project: 'หุ่นยนต์ทำความสะอาดอัตโนมัติ', advisor: 'ครูสมปอง สอนดี' },
  { id: 2, name: 'นางสาวสมหญิง ขยันยิ่ง', type: 'award', level: 'ปวส.', project: 'ระบบจัดการฟาร์มไก่อัจฉริยะ', advisor: 'ครูสมศรี มีใจ', awardLevel: 'รางวัลชนะเลิศอันดับ 1' },
];

const initialConfig = {
  directorName: 'นายณัฐนนท์ ภู่อริยพงศ์',
  directorPosition: 'ผู้อำนวยการวิทยาลัยเทคนิคลำปาง',
  issueDate: '๒๕ สิงหาคม',
  issueYear: '2569',
  descriptionText: 'ใน โครงการจัดแสดงผลงาน สิ่งประดิษฐ์ งานสร้างสรรค์ หรืองานวิจัย ตามรายวิชาโครงการฯ\nและ โครงการยกย่องเชิดชูเกียรติ ด้านการจัดทำวิจัย นวัตกรรมและผลงานสิ่งประดิษฐ์\nภาคเรียนที่ 1 ปีการศึกษา 2569 วิทยาลัยเทคนิคลำปาง\nขอให้มีความเจริญก้าวหน้าอย่างยิ่งขึ้นไป',
  bgImageUrl: null,
  signatureImageUrl: null,
  logo1Url: 'https://i.ibb.co/3sRQ7bZ/39627-19021113130915.png',
  logo2Url: 'https://i.ibb.co/K2sYmJ4/272487743-107015995222309-2571363638503863366-n.jpg',
  fsName: 2.0,
  fsProject: 1.8,
  fsLevel: 1.6,
  fsDesc: 1.2,
  fsDirName: 1.2,
  fsDirPos: 1.2,
  fsDate: 1.0,
  paddingTop: 71,
  paddingBottom: 18,
  signatureHeight: 35
};

export default function CertificateApp() {
  const [activeTab, setActiveTab] = useState('menu');
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem('cert_students');
    return saved ? JSON.parse(saved) : initialStudents;
  });
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('cert_config');
    const parsed = saved ? JSON.parse(saved) : {};
    return { ...initialConfig, ...parsed };
  });

  const [selectedType, setSelectedType] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');

  const [isEditing, setIsEditing] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);
  
  const [previewStudent, setPreviewStudent] = useState(null);
  const [batchStudents, setBatchStudents] = useState([]); // เพิ่ม State สำหรับพิมพ์หลายใบ
  const [previewRecipient, setPreviewRecipient] = useState('student');
  
  // เพิ่ม State สำหรับ Modal แจ้งเตือนแทน alert/confirm
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'alert', message: '', onConfirm: null });

  const printRef = useRef(null);
  const fileInputRef = useRef(null);
  const signatureInputRef = useRef(null);
  const csvInputRef = useRef(null); // เพิ่มอ้างอิงสำหรับไฟล์ CSV
  const logo1InputRef = useRef(null);
  const logo2InputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('cert_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('cert_config', JSON.stringify(config));
  }, [config]);

  const handleSaveStudent = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newStudent = {
      id: isEditing ? currentStudent.id : Date.now(),
      name: formData.get('name'),
      type: formData.get('type'),
      level: formData.get('level'),
      project: formData.get('project'),
      advisor: formData.get('advisor'),
      awardLevel: formData.get('type') === 'award' ? formData.get('awardLevel') : null
    };

    if (isEditing) {
      setStudents(students.map(s => s.id === newStudent.id ? newStudent : s));
    } else {
      setStudents([...students, newStudent]);
    }
    
    setIsEditing(false);
    setCurrentStudent(null);
    setActiveTab('manage');
  };

  const showAlert = (message) => {
    setModalConfig({ isOpen: true, type: 'alert', message, onConfirm: null });
  };

  const closeModal = () => {
    setModalConfig({ isOpen: false, type: 'alert', message: '', onConfirm: null });
  };

  const handleDeleteStudent = (id) => {
    setModalConfig({
      isOpen: true,
      type: 'confirm',
      message: 'คุณต้องการลบข้อมูลนี้ใช่หรือไม่?',
      onConfirm: () => {
        setStudents(students.filter(s => s.id !== id));
        closeModal();
      }
    });
  };

  const handleSaveConfig = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setConfig(prevConfig => ({
      ...prevConfig,
      directorName: formData.get('directorName'),
      directorPosition: formData.get('directorPosition'),
      issueDate: formData.get('issueDate'),
      issueYear: formData.get('issueYear'),
      descriptionText: formData.get('descriptionText'),
      fsName: parseFloat(formData.get('fsName')) || 2.0,
      fsProject: parseFloat(formData.get('fsProject')) || 1.8,
      fsLevel: parseFloat(formData.get('fsLevel')) || 1.6,
      fsDesc: parseFloat(formData.get('fsDesc')) || 1.2,
      fsDirName: parseFloat(formData.get('fsDirName')) || 1.2,
      fsDirPos: parseFloat(formData.get('fsDirPos')) || 1.2,
      fsDate: parseFloat(formData.get('fsDate')) || 1.0,
      paddingTop: parseFloat(formData.get('paddingTop')) || 71,
      paddingBottom: parseFloat(formData.get('paddingBottom')) || 18,
      signatureHeight: parseFloat(formData.get('signatureHeight')) || 35,
    }));
    showAlert('บันทึกการตั้งค่าเรียบร้อยแล้ว');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prevConfig => ({
          ...prevConfig,
          bgImageUrl: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setConfig(prevConfig => ({
      ...prevConfig,
      bgImageUrl: null
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prevConfig => ({
          ...prevConfig,
          signatureImageUrl: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveSignature = () => {
    setConfig(prevConfig => ({
      ...prevConfig,
      signatureImageUrl: null
    }));
    if (signatureInputRef.current) {
      signatureInputRef.current.value = "";
    }
  };

  const handleLogo1Upload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prevConfig => ({ ...prevConfig, logo1Url: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo1 = () => {
    setConfig(prevConfig => ({ ...prevConfig, logo1Url: initialConfig.logo1Url }));
    if (logo1InputRef.current) logo1InputRef.current.value = "";
  };

  const handleLogo2Upload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prevConfig => ({ ...prevConfig, logo2Url: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo2 = () => {
    setConfig(prevConfig => ({ ...prevConfig, logo2Url: initialConfig.logo2Url }));
    if (logo2InputRef.current) logo2InputRef.current.value = "";
  };

  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      // แยกข้อมูลทีละบรรทัด รองรับทั้ง Windows และ Mac
      const rows = text.split(/\r?\n/);
      const newStudents = [];
      
      // เริ่มที่ index 1 เพื่อข้ามบรรทัดหัวตาราง (Header)
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i].trim();
        if (!row) continue;
        
        // แยกด้วยลูกน้ำ (,) โดยไม่สนใจลูกน้ำที่อยู่ในเครื่องหมายคำพูด ("")
        const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(col => col.replace(/^"|"$/g, '').trim());
        
        // ตรวจสอบว่ามีข้อมูลอย่างน้อย 4 คอลัมน์ (ชื่อ, ระดับ, ผลงาน, ครู)
        if (cols.length >= 4 && cols[0]) {
           const typeToAssign = selectedType === 'all' ? 'participation' : selectedType;
           newStudents.push({
             id: Date.now() + i, // สร้าง ID ชั่วคราว
             name: cols[0] || '',
             level: cols[1] || 'ปวช.',
             project: cols[2] || '',
             advisor: cols[3] || '',
             type: typeToAssign, // อิงตามเมนูที่กำลังเปิดอยู่
             awardLevel: cols[4] || '' 
           });
        }
      }
      
      if (newStudents.length > 0) {
         setStudents(prev => [...prev, ...newStudents]);
         showAlert(`นำเข้าข้อมูลสำเร็จจำนวน ${newStudents.length} รายการ`);
      } else {
         showAlert('ไม่พบข้อมูล หรือรูปแบบไฟล์ไม่ถูกต้อง กรุณาตรวจสอบไฟล์ CSV');
      }
    };
    // อ่านไฟล์ด้วยการเข้ารหัส UTF-8
    reader.readAsText(file, 'UTF-8');
    e.target.value = null; // รีเซ็ต input ให้เลือกไฟล์เดิมซ้ำได้
  };

  const handleExportCSV = () => {
    // กรองข้อมูลเฉพาะที่กำลังแสดงอยู่บนหน้าจอ
    const exportData = students.filter(s => {
      const typeMatch = selectedType === 'all' || s.type === selectedType;
      const levelMatch = selectedLevel === 'all' || s.level === selectedLevel;
      return typeMatch && levelMatch;
    });

    if (exportData.length === 0) {
      showAlert('ไม่มีข้อมูลสำหรับส่งออก');
      return;
    }

    // สร้างหัวตาราง
    const headers = ['ชื่อ-สกุล', 'ระดับชั้น', 'ชื่อผลงาน', 'ครูที่ปรึกษา', 'ประเภท', 'ระดับรางวัล'];
    const csvRows = [headers.join(',')];

    // จัดเตรียมข้อมูลในแต่ละแถว
    exportData.forEach(student => {
      const row = [
        `"${(student.name || '').toString().replace(/"/g, '""')}"`,
        `"${(student.level || '').toString().replace(/"/g, '""')}"`,
        `"${(student.project || '').toString().replace(/"/g, '""')}"`,
        `"${(student.advisor || '').toString().replace(/"/g, '""')}"`,
        `"${student.type === 'participation' ? 'เข้าร่วมโครงการ' : 'ได้รับรางวัล'}"`,
        `"${(student.awardLevel || '').toString().replace(/"/g, '""')}"`
      ];
      csvRows.push(row.join(','));
    });

    // เพิ่มรหัสอักขระ BOM (\uFEFF) นำหน้า เพื่อให้ Excel อ่านภาษาไทย (UTF-8) ได้ถูกต้อง
    const csvString = csvRows.join('\n');
    const bom = '\uFEFF'; 
    const blob = new Blob([bom + csvString], { type: 'text/csv;charset=utf-8;' });
    
    // สร้างลิงก์ดาวน์โหลดจำลองแล้วคลิก
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `ข้อมูลเกียรติบัตร_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const renderMenu = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 max-w-4xl mx-auto mt-10">
      <div 
        onClick={() => { setSelectedType('participation'); setActiveTab('manage'); }}
        className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer border-l-4 border-blue-500 group"
      >
        <div className="flex items-center justify-between mb-4">
          <BookOpen className="w-12 h-12 text-blue-500 group-hover:scale-110 transition-transform" />
          <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">โครงการ</span>
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">เกียรติบัตรเข้าร่วม</h3>
        <p className="text-gray-600">จัดการและพิมพ์เกียรติบัตรสำหรับผู้เข้าร่วมโครงการจัดแสดงผลงาน แยกระดับ ปวช. และ ปวส.</p>
      </div>

      <div 
        onClick={() => { setSelectedType('award'); setActiveTab('manage'); }}
        className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer border-l-4 border-yellow-500 group"
      >
         <div className="flex items-center justify-between mb-4">
          <Award className="w-12 h-12 text-yellow-500 group-hover:scale-110 transition-transform" />
          <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">รางวัล</span>
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">เกียรติบัตรรางวัล</h3>
        <p className="text-gray-600">จัดการและพิมพ์เกียรติบัตรสำหรับผลงานที่ได้รับรางวัล แยกระดับ ปวช. และ ปวส.</p>
      </div>

      <div 
        onClick={() => setActiveTab('settings')}
        className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer border-l-4 border-gray-500 group col-span-1 md:col-span-2 flex items-center gap-4"
      >
        <Settings className="w-10 h-10 text-gray-500 group-hover:rotate-90 transition-transform" />
        <div>
            <h3 className="text-xl font-bold text-gray-800">ตั้งค่าระบบ</h3>
            <p className="text-gray-600">จัดการชื่อผู้อำนวยการ, วันที่จัดงาน, และเทมเพลต</p>
        </div>
      </div>
    </div>
  );

  const renderManage = () => {
    const filteredStudents = students.filter(s => {
      const typeMatch = selectedType === 'all' || s.type === selectedType;
      const levelMatch = selectedLevel === 'all' || s.level === selectedLevel;
      return typeMatch && levelMatch;
    });

    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveTab('menu')}
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-gray-700" />
            </button>
            <h2 className="text-2xl font-bold text-gray-800">
              จัดการข้อมูล 
              {selectedType === 'participation' ? ' (เข้าร่วมโครงการ)' : selectedType === 'award' ? ' (ได้รับรางวัล)' : 'ทั้งหมด'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                if(filteredStudents.length === 0) {
                  showAlert('ไม่มีข้อมูลสำหรับพิมพ์');
                  return;
                }
                setBatchStudents(filteredStudents);
                setPreviewStudent(null);
                setActiveTab('preview');
              }}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors shadow-md"
              title="พิมพ์เกียรติบัตรทั้งหมดในหน้านี้"
            >
              <Printer className="w-5 h-5" /> พิมพ์ทั้งหมด
            </button>
            <input 
              type="file" 
              accept=".csv" 
              ref={csvInputRef}
              onChange={handleImportCSV}
              className="hidden"
            />
            <button 
              onClick={() => csvInputRef.current?.click()}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors shadow-md"
              title="นำเข้าจากไฟล์ CSV (UTF-8)"
            >
              <Upload className="w-5 h-5" /> นำเข้า CSV
            </button>
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors shadow-md"
              title="ส่งออกข้อมูลเป็นไฟล์เปิดใน Excel"
            >
              <Download className="w-5 h-5" /> ส่งออก Excel
            </button>
            <button 
              onClick={() => {
                setIsEditing(false);
                setCurrentStudent(null);
                setActiveTab('form');
              }}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-md"
            >
              <Plus className="w-5 h-5" /> เพิ่มข้อมูล
            </button>
          </div>
        </div>

        <div className="flex gap-4 mb-6 bg-white p-4 rounded-xl shadow-sm">
          <select 
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="border-gray-300 rounded-md shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
          >
            <option value="all">ทุกระดับชั้น</option>
            <option value="ปวช.">ประกาศนียบัตรวิชาชีพ(ปวช.)</option>
            <option value="ปวส.">ประกาศนียบัตรวิชาชีพชั้นสูง(ปวส.)</option>
          </select>
          <select 
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="border-gray-300 rounded-md shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
          >
            <option value="all">ทุกประเภท</option>
            <option value="participation">เข้าร่วมโครงการ</option>
            <option value="award">ได้รับรางวัล</option>
          </select>
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                <tr>
                  <th className="px-6 py-4">ชื่อ-สกุล</th>
                  <th className="px-6 py-4">ระดับ</th>
                  <th className="px-6 py-4">ชื่อโครงงาน/ผลงาน</th>
                  <th className="px-6 py-4">ประเภท/รางวัล</th>
                  <th className="px-6 py-4 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? filteredStudents.map(student => (
                  <tr key={student.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                      {student.name}
                    </td>
                    <td className="px-6 py-4">{student.level}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{student.project}</div>
                      <div className="text-xs text-gray-500">ที่ปรึกษา: {student.advisor}</div>
                    </td>
                    <td className="px-6 py-4">
                      {student.type === 'participation' ? (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">เข้าร่วม</span>
                      ) : (
                        <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded">{student.awardLevel}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 flex justify-center gap-2">
                      <button 
                        onClick={() => {
                          setPreviewStudent(student);
                          setActiveTab('preview');
                        }}
                        className="text-white bg-green-500 hover:bg-green-600 p-2 rounded-md transition-colors"
                        title="พิมพ์เกียรติบัตร"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          setIsEditing(true);
                          setCurrentStudent(student);
                          setActiveTab('form');
                        }}
                        className="text-white bg-blue-500 hover:bg-blue-600 p-2 rounded-md transition-colors"
                        title="แก้ไข"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteStudent(student.id)}
                        className="text-white bg-red-500 hover:bg-red-600 p-2 rounded-md transition-colors"
                        title="ลบ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">ไม่มีข้อมูล</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderForm = () => (
    <div className="p-6 max-w-2xl mx-auto mt-10 bg-white rounded-2xl shadow-xl">
       <div className="flex items-center justify-between mb-6 border-b pb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            {isEditing ? 'แก้ไขข้อมูล' : 'เพิ่มข้อมูลใหม่'}
          </h2>
          <button 
            onClick={() => setActiveTab('manage')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

      <form onSubmit={handleSaveStudent} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-2 md:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-สกุล</label>
            <input 
              type="text" 
              name="name" 
              required
              defaultValue={currentStudent?.name || ''}
              className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
              placeholder="เช่น นายเรียนดี มีวิชา"
            />
          </div>
          
          <div className="col-span-2 md:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">ระดับชั้น</label>
            <select 
              name="level"
              defaultValue={currentStudent?.level || 'ปวช.'}
              className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
            >
              <option value="ปวช.">ประกาศนียบัตรวิชาชีพ(ปวช.)</option>
              <option value="ปวส.">ประกาศนียบัตรวิชาชีพชั้นสูง(ปวส.)</option>
            </select>
          </div>

          <div className="col-span-2">
             <label className="block text-sm font-medium text-gray-700 mb-1">ประเภทเกียรติบัตร</label>
             <div className="flex gap-4">
                <label className="inline-flex items-center">
                  <input type="radio" name="type" value="participation" defaultChecked={currentStudent?.type !== 'award'} className="text-blue-600 border-gray-300 focus:ring-blue-500" />
                  <span className="ml-2">เข้าร่วมโครงการ</span>
                </label>
                <label className="inline-flex items-center">
                  <input type="radio" name="type" value="award" defaultChecked={currentStudent?.type === 'award'} className="text-blue-600 border-gray-300 focus:ring-blue-500" />
                  <span className="ml-2">ได้รับรางวัล</span>
                </label>
             </div>
          </div>

          <div className="col-span-2 award-field">
             <label className="block text-sm font-medium text-gray-700 mb-1">ระดับรางวัล (กรอกเฉพาะกรณีได้รางวัล)</label>
             <input 
                type="text" 
                name="awardLevel" 
                defaultValue={currentStudent?.awardLevel || ''}
                className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
                placeholder="เช่น รางวัลชนะเลิศอันดับ 1, รางวัลชมเชย"
              />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อโครงการ/ผลงาน/สิ่งประดิษฐ์</label>
            <input 
              type="text" 
              name="project" 
              required
              defaultValue={currentStudent?.project || ''}
              className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">ครูที่ปรึกษา</label>
            <input 
              type="text" 
              name="advisor" 
              required
              defaultValue={currentStudent?.advisor || ''}
              className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t gap-4">
           <button 
            type="button"
            onClick={() => setActiveTab('manage')}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            ยกเลิก
          </button>
          <button 
            type="submit"
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
          >
            <Save className="w-5 h-5" /> บันทึกข้อมูล
          </button>
        </div>
      </form>
    </div>
  );

  const renderSettings = () => (
     <div className="p-6 max-w-2xl mx-auto mt-10 bg-white rounded-2xl shadow-xl">
        <div className="flex items-center justify-between mb-6 border-b pb-4">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Settings className="w-6 h-6 text-gray-600"/> ตั้งค่าระบบเกียรติบัตร
          </h2>
          <button 
            onClick={() => setActiveTab('menu')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="mb-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-blue-600" /> อัปโหลดภาพพื้นหลังเกียรติบัตร (Template)
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload}
                ref={fileInputRef}
                className="hidden" 
                id="bg-upload"
              />
              <label 
                htmlFor="bg-upload"
                className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer transition-colors font-medium"
              >
                <Upload className="w-4 h-4" /> เลือกไฟล์ภาพ
              </label>
              {config.bgImageUrl && (
                <button 
                  type="button"
                  onClick={handleRemoveImage}
                  className="text-sm text-red-600 hover:text-red-800 underline"
                >
                  ลบภาพ/ใช้ค่าเริ่มต้น
                </button>
              )}
            </div>
            
            <div className="mt-4 border-2 border-dashed border-gray-300 rounded-lg p-2 bg-white flex justify-center items-center min-h-[200px] relative overflow-hidden group">
              {config.bgImageUrl ? (
                <img 
                  src={config.bgImageUrl} 
                  alt="Background Preview" 
                  className="max-h-[300px] object-contain rounded"
                />
              ) : (
                <div className="text-center text-gray-500">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>ยังไม่มีภาพอัปโหลด (ระบบจะใช้ภาพเริ่มต้นหากไม่ระบุ)</p>
                  <p className="text-xs mt-1">แนะนำ: ภาพขนาด A4 แนวนอน (อัตราส่วน 297:210)</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mb-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-blue-600" /> อัปโหลดลายเซ็นดิจิทัล (Digital Signature)
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleSignatureUpload}
                ref={signatureInputRef}
                className="hidden" 
                id="sig-upload"
              />
              <label 
                htmlFor="sig-upload"
                className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer transition-colors font-medium"
              >
                <Upload className="w-4 h-4" /> เลือกลายเซ็น
              </label>
              {config.signatureImageUrl && (
                <button 
                  type="button"
                  onClick={handleRemoveSignature}
                  className="text-sm text-red-600 hover:text-red-800 underline"
                >
                  ลบลายเซ็นออก (เพื่อเซ็นสด)
                </button>
              )}
            </div>
            
            <div className="mt-4 border-2 border-dashed border-gray-300 rounded-lg p-2 bg-white flex justify-center items-center min-h-[120px] relative overflow-hidden group">
              {config.signatureImageUrl ? (
                <img 
                  src={config.signatureImageUrl} 
                  alt="Signature Preview" 
                  className="max-h-[100px] object-contain rounded"
                />
              ) : (
                <div className="text-center text-gray-500">
                  <p>ยังไม่มีลายเซ็นอัปโหลด (ระบบจะเว้นพื้นที่ว่างไว้สำหรับเซ็นสด)</p>
                  <p className="text-xs mt-1">แนะนำ: ใช้ไฟล์ PNG พื้นหลังโปร่งใส</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mb-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-blue-600" /> อัปโหลดโลโก้ระบบ (แถบเมนูด้านบน)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">โลโก้ที่ 1 (ซ้าย)</label>
              <div className="flex items-center gap-4">
                <input type="file" accept="image/*" onChange={handleLogo1Upload} ref={logo1InputRef} className="hidden" id="logo1-upload" />
                <label htmlFor="logo1-upload" className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer transition-colors text-sm font-medium">
                  <Upload className="w-4 h-4" /> เปลี่ยนโลโก้
                </label>
                {config.logo1Url !== initialConfig.logo1Url && (
                  <button type="button" onClick={handleRemoveLogo1} className="text-sm text-red-600 hover:text-red-800 underline">คืนค่าเริ่มต้น</button>
                )}
              </div>
              <div className="border border-gray-300 rounded-lg p-2 bg-white flex justify-center items-center h-24">
                <img src={config.logo1Url} alt="Logo 1 Preview" className="max-h-full object-contain" />
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">โลโก้ที่ 2 (ขวา)</label>
              <div className="flex items-center gap-4">
                <input type="file" accept="image/*" onChange={handleLogo2Upload} ref={logo2InputRef} className="hidden" id="logo2-upload" />
                <label htmlFor="logo2-upload" className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer transition-colors text-sm font-medium">
                  <Upload className="w-4 h-4" /> เปลี่ยนโลโก้
                </label>
                {config.logo2Url !== initialConfig.logo2Url && (
                  <button type="button" onClick={handleRemoveLogo2} className="text-sm text-red-600 hover:text-red-800 underline">คืนค่าเริ่มต้น</button>
                )}
              </div>
              <div className="border border-gray-300 rounded-lg p-2 bg-white flex justify-center items-center h-24">
                <img src={config.logo2Url} alt="Logo 2 Preview" className="max-h-full object-contain" />
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveConfig} className="space-y-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b">ข้อมูลสำหรับพิมพ์บนเกียรติบัตร</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อผู้ลงนาม (ผู้อำนวยการ)</label>
              <input 
                type="text" 
                name="directorName" 
                defaultValue={config.directorName}
                required
                className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ตำแหน่ง</label>
              <input 
                type="text" 
                name="directorPosition" 
                defaultValue={config.directorPosition}
                required
                className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">วันที่ออกให้ (เช่น ๒๕ สิงหาคม)</label>
              <input 
                type="text" 
                name="issueDate" 
                defaultValue={config.issueDate}
                required
                className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ปี พ.ศ. (เช่น 2569)</label>
              <input 
                type="text" 
                name="issueYear" 
                defaultValue={config.issueYear}
                required
                className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ข้อความรายละเอียดโครงการ</label>
            <textarea 
              name="descriptionText" 
              defaultValue={config.descriptionText}
              required
              rows="4"
              className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200"
            ></textarea>
          </div>
          
          <h3 className="text-lg font-bold text-gray-800 mt-8 mb-4 pb-2 border-b">ตั้งค่าขนาดตัวอักษร (หน่วย rem)</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อผู้รับ</label>
              <input type="number" step="0.1" name="fsName" defaultValue={config.fsName || 2.0} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อผลงาน</label>
              <input type="number" step="0.1" name="fsProject" defaultValue={config.fsProject || 1.8} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ระดับ/รางวัล</label>
              <input type="number" step="0.1" name="fsLevel" defaultValue={config.fsLevel || 1.6} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">รายละเอียดโครงการ</label>
              <input type="number" step="0.1" name="fsDesc" defaultValue={config.fsDesc || 1.2} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อผู้อำนวยการ</label>
              <input type="number" step="0.1" name="fsDirName" defaultValue={config.fsDirName || 1.2} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ตำแหน่ง</label>
              <input type="number" step="0.1" name="fsDirPos" defaultValue={config.fsDirPos || 1.2} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">วันที่ออก</label>
              <input type="number" step="0.1" name="fsDate" defaultValue={config.fsDate || 1.0} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
          </div>
          
          <h3 className="text-lg font-bold text-gray-800 mt-8 mb-4 pb-2 border-b">ตั้งค่าระยะห่างและขนาดลายเซ็น (หน่วย มิลลิเมตร - mm)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ระยะขอบบน</label>
              <input type="number" step="1" name="paddingTop" defaultValue={config.paddingTop || 71} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ระยะขอบล่าง</label>
              <input type="number" step="1" name="paddingBottom" defaultValue={config.paddingBottom || 18} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ขนาดพื้นที่ลายเซ็น</label>
              <input type="number" step="1" name="signatureHeight" defaultValue={config.signatureHeight || 35} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200" />
            </div>
          </div>
          
           <div className="flex justify-end pt-4 border-t mt-6">
            <button 
              type="submit"
              className="flex items-center gap-2 px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors shadow-md"
            >
              <Save className="w-5 h-5" /> บันทึกการตั้งค่า
            </button>
          </div>
        </form>
     </div>
  );

  const renderPreview = () => {
    if (!previewStudent && batchStudents.length === 0) return null;

    const fallbackImage = 'https://i.ibb.co/6yqG0Xn/ChatGPT-Image-5-2569-13-02-35.png';
    const studentsToRender = batchStudents.length > 0 ? batchStudents : [previewStudent];

    // ฟังก์ชันสำหรับแปลงชื่อระดับชั้นแบบย่อ เป็นชื่อเต็มบนเกียรติบัตร
    const getFullLevelName = (level) => {
      if (level === 'ปวช.') return 'ประกาศนียบัตรวิชาชีพ(ปวช.)';
      if (level === 'ปวส.') return 'ประกาศนียบัตรวิชาชีพชั้นสูง(ปวส.)';
      return level; // หากไม่ใช่ ปวช./ปวส. ให้แสดงค่าเดิมที่กรอกมา
    };

    return (
      <div className="p-4 md:p-8 flex flex-col items-center bg-gray-100 min-h-screen">
        
        <div className="print-hidden w-full max-w-5xl flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow sticky top-4 z-50">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setPreviewStudent(null);
                setBatchStudents([]);
                setActiveTab('manage');
              }}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" /> กลับไปหน้าจัดการ
            </button>
            <div className="h-8 w-px bg-gray-300"></div>
            <div className="flex items-center gap-2">
              <label className="font-medium text-gray-700">พิมพ์สำหรับ:</label>
              <select 
                value={previewRecipient}
                onChange={(e) => setPreviewRecipient(e.target.value)}
                className="border-gray-300 text-sm rounded-md shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 py-1.5"
              >
                <option value="student">นักศึกษา (เจ้าของผลงาน)</option>
                <option value="advisor">ครูที่ปรึกษา</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <span className="text-gray-600 font-medium">จำนวน {studentsToRender.length} ใบ</span>
             <button 
              onClick={handlePrint}
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors shadow-md font-bold text-lg"
            >
              <Printer className="w-6 h-6" /> สั่งพิมพ์
            </button>
          </div>
        </div>

        {/* พื้นที่สำหรับพิมพ์ (วนลูปสร้างเกียรติบัตรตามจำนวน) */}
        <div id="print-area" className="w-full flex flex-col items-center gap-8 print:gap-0" ref={printRef}>
          {studentsToRender.map((student, index) => {
            const isAward = student.type === 'award';
            return (
              <div 
                key={student.id || index}
                className="certificate-container bg-white shadow-2xl relative overflow-hidden shrink-0" 
                style={{ 
                  width: '297mm',
                  height: '210mm',
                }}
              >
                <img 
                  src={config.bgImageUrl || fallbackImage} 
                  alt="Certificate Background" 
                  className="absolute inset-0 w-full h-full object-fill z-0"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                
                <div 
                  className="absolute inset-0 flex flex-col items-center px-[30mm] z-10 text-center"
                  style={{
                    paddingTop: `${config.paddingTop || 71}mm`,
                    paddingBottom: `${config.paddingBottom || 18}mm`
                  }}
                >
                  <div className="flex flex-col items-center w-full">
                    <h1 
                      className="font-bold text-[#002060] leading-tight"
                      style={{ fontSize: `${config.fsName}rem` }}
                    >
                      {isAward && previewRecipient === 'advisor' ? student.advisor : student.name}
                    </h1>
                    
                    <h2 
                      className="font-bold text-[#002060] leading-tight mt-1"
                      style={{ fontSize: `${config.fsProject}rem` }}
                    >
                      ผลงาน : {student.project}
                    </h2>
                    
                    <h3 
                      className="font-bold text-[#002060] leading-tight mt-0.5"
                      style={{ fontSize: `${config.fsLevel}rem` }}
                    >
                      {isAward ? `${student.awardLevel} ระดับ ${getFullLevelName(student.level)}` : `ระดับ ${getFullLevelName(student.level)}`}
                    </h3>
                  </div>

                  <div 
                    className="text-[#002060] font-medium leading-relaxed whitespace-pre-line w-full max-w-4xl mt-3"
                    style={{ fontSize: `${config.fsDesc}rem` }}
                  >
                    {config.descriptionText}
                  </div>

                  <div className="flex flex-col items-center w-full mt-2">
                    <div 
                      className="w-full flex items-center justify-center relative"
                      style={{ height: `${config.signatureHeight || 30}mm` }}
                    >
                      {config.signatureImageUrl && (
                        <img 
                          src={config.signatureImageUrl} 
                          alt="Director Signature" 
                          className="max-h-full max-w-[60%] object-contain"
                          style={{ mixBlendMode: 'multiply' }}
                        />
                      )}
                    </div>
                    
                    <div className="flex flex-col items-center gap-1 -mt-1">
                      <p 
                        className="font-bold text-[#002060]"
                        style={{ fontSize: `${config.fsDirName}rem` }}
                      >
                        ({config.directorName})
                      </p>
                      <p 
                        className="text-[#002060]"
                        style={{ fontSize: `${config.fsDirPos}rem` }}
                      >
                        {config.directorPosition}
                      </p>
                    </div>
                    
                    <div 
                      className="flex items-center gap-4 mt-1 text-[#002060]"
                      style={{ fontSize: `${config.fsDate}rem` }}
                    >
                      <span>ให้ไว้ ณ วันที่</span>
                      <span>{config.issueDate}</span>
                      <span>พ.ศ. {config.issueYear}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <style dangerouslySetInnerHTML={{__html: `
          @media print {
            body * {
              visibility: hidden;
            }
            #print-area, #print-area * {
              visibility: visible;
            }
            #print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              display: block;
            }
            .certificate-container {
              position: relative;
              width: 297mm;
              height: 210mm;
              margin: 0;
              padding: 0;
              box-shadow: none;
              page-break-after: always;
              break-after: page;
            }
            .print-hidden {
              display: none !important;
            }
            @page {
              size: A4 landscape;
              margin: 0;
            }
          }
        `}} />
      </div>
    );
  };

  const renderModal = () => {
    if (!modalConfig.isOpen) return null;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl">
          <h3 className="text-lg font-bold mb-4 text-gray-800">
            {modalConfig.type === 'confirm' ? 'ยืนยันการดำเนินการ' : 'แจ้งเตือน'}
          </h3>
          <p className="text-gray-600 mb-6">{modalConfig.message}</p>
          <div className="flex justify-end gap-3">
            {modalConfig.type === 'confirm' && (
              <button 
                onClick={closeModal} 
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-800 transition-colors"
              >
                ยกเลิก
              </button>
            )}
            <button
              onClick={() => {
                if (modalConfig.onConfirm) modalConfig.onConfirm();
                else closeModal();
              }}
              className={`px-4 py-2 text-white rounded-lg transition-colors ${
                modalConfig.type === 'confirm' ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              ตกลง
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans print:bg-white">
      {renderModal()}
      <div className="print-hidden bg-[#002060] text-white p-4 shadow-md border-b-4 border-yellow-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
             {/* โลโก้ที่ 1: วิทยาลัยเทคนิคลำปาง */}
             <div className="bg-white p-1 rounded-full shadow-lg flex-shrink-0">
                <img 
                  src={config.logo1Url} 
                  alt="Logo 1" 
                  className="w-14 h-14 object-contain rounded-full"
                />
             </div>
             {/* โลโก้ที่ 2: สิ่งประดิษฐ์คนรุ่นใหม่ */}
             <div className="bg-white p-1 rounded-full shadow-lg flex-shrink-0">
                <img 
                  src={config.logo2Url} 
                  alt="Logo 2" 
                  className="w-14 h-14 object-contain rounded-full"
                />
             </div>
             
             <div className="hidden md:block h-10 w-px bg-blue-800 mx-2"></div>
             
             <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-wide text-yellow-400 drop-shadow-md">
                  ระบบจัดการเกียรติบัตร
                </h1>
                <p className="text-sm text-blue-100 font-medium">
                  วิทยาลัยเทคนิคลำปาง
                </p>
             </div>
          </div>
          
          <div className="flex items-center gap-2 bg-blue-800 px-4 py-2 rounded-full border border-blue-700">
            <Award className="w-5 h-5 text-yellow-400" />
            <span className="text-sm font-semibold text-blue-100">ปีการศึกษา 2569</span>
          </div>
        </div>
      </div>

      <main className="pb-12">
        {activeTab === 'menu' && renderMenu()}
        {activeTab === 'manage' && renderManage()}
        {activeTab === 'form' && renderForm()}
        {activeTab === 'settings' && renderSettings()}
        {activeTab === 'preview' && renderPreview()}
      </main>
    </div>
  );
}
