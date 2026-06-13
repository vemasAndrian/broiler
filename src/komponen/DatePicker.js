import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

export default function DatePicker({label, onDateChange, inputBoxStyle, value}) {
  const [date, setDate] = useState(value ? new Date(value) : new Date());
  const [show, setShow] = useState(false);
  const [text, setText] = useState(label ?? ''); 
  const [isSelected, setIsSelected] = useState(false);

  useEffect(() => {
    if (value) {
      const d = new Date(value);
      setDate(d);
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0'); // Januari adalah 0
      const year = d.getFullYear();
      setText(`${day}-${month}-${year}`);
      setIsSelected(true);
    } else {
      setDate(new Date());
      setText(label ?? '');
      setIsSelected(false);
    }
  }, [value]);

  const onChange = (event, selectedDate) => {
    setShow(Platform.OS === 'ios'); 
    
    if (selectedDate) {
      setDate(selectedDate);

      // 1. Ambil tanggal, bulan, dan tahun
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0'); // Januari adalah 0
      const year = selectedDate.getFullYear();

      // 2. Gabungkan dengan format dd-mm-yyyy untuk text input
      const fDate = `${day}-${month}-${year}`;
      
      setText(fDate);
      setIsSelected(true);

      if (onDateChange) {
        // Mengembalikan format YYYY-MM-DD (tanggal saja tanpa timestamp)
        const dateOnlyString = `${year}-${month}-${day}`;
        onDateChange(dateOnlyString);
      }
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={[styles.inputBox, inputBoxStyle]} onPress={() => setShow(true)}>
        <Text style={[styles.inputText, (isSelected) ? {color: '#000', fontWeight: 'bold'} : {color: '#666'}]}>{text}</Text>
        <Ionicons name={"calendar-outline"} color='#333' size={24} />
      </TouchableOpacity>

      {show && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // label: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#333' },
  
  inputBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
  },
  inputText: { fontSize: 14, color: '#000000' },
}); 