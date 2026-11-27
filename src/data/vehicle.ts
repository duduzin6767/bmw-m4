export const model = 'BMW M4 Competition Coupé'
export const links = {
  configurator: 'https://configure.bmw.com.br/pt_BR/configid/e0cqjg7w',
  bmw: 'https://www.bmw.com.br/pt/all-models/m-series/bmw-4-series-m-models/bmw-m4-coupe.html',
  press: 'https://www.press.bmwgroup.com/brazil/article/detail/T0457854PT?language=pt',
  proposal: 'https://ilc.bmwgroup.com.br/campaign?campaign=13119&preview=True',
  whatsapp: 'https://api.whatsapp.com/send?phone=5511941942810&text=Ol%C3%A1%2C%20BMW.%20Gostaria%20de%20informa%C3%A7%C3%B5es%20sobre%20o%20BMW%20M4%20Competition%20Coup%C3%A9.',
  visit: 'https://www.bmw.com.br/dlo/pt-br/bmw/dealer-locator.html',
}
export const stats = [
  { value: '510', unit: 'cv', label: 'Potência máxima' },
  { value: '650', unit: 'Nm', label: 'Torque máximo' },
  { value: '3,9', unit: 's', label: '0–100 km/h' },
  { value: '290', unit: 'km/h', label: 'Velocidade máxima' },
]
export const configuration = [
  { name: 'Pintura', value: 'Cinza Skyscraper metálico', code: 'P0C4W' },
  { name: 'Rodas', value: 'M Double Spoke 826 M bicolores, 19″ / 20″', code: 'S01T8' },
  { name: 'Revestimento', value: 'Couro Full Merino Laranja Kyalami / Preto', code: 'FX3KX' },
  { name: 'Acabamento interno', value: 'Fibra de carbono', code: 'S04MC' },
]
export const exterior = [
  { title:'Frente', label:'Grade e faróis do CSL', text:'As entradas verticais de ar enquadram a grade e os faróis de assinatura amarela.', image:'csl-frente', alt:'BMW M4 CSL visto de três quartos dianteiro' },
  { title:'Perfil', label:'Silhueta e teto de carbono', text:'O teto preto acompanha a linha descendente do coupé. A faixa vermelha contorna a parte inferior da carroceria.', image:'csl-perfil', alt:'Perfil lateral do BMW M4 CSL' },
  { title:'Rodas', label:'Roda forjada e freio carbono-cerâmico', text:'Os raios da roda deixam à vista o disco carbono-cerâmico e a pinça.', image:'csl-roda', alt:'Roda dianteira do BMW M4 CSL em close, com pinça vermelha' },
  { title:'Traseira', label:'Aerofólio integrado e quatro saídas', text:'A borda elevada da tampa do porta-malas prolonga a carroceria acima das lanternas e do difusor.', image:'csl-traseira', alt:'Traseira do BMW M4 CSL com lanternas acesas, difusor e quatro saídas de escape' },
]
export const cslPhotography = 'https://www.press.bmwgroup.com/usa/photo/compilation/T0392153EN_US/the-bmw-m4-csl'

export const cockpit = [
  { title: 'Cockpit', label: 'BMW Curved Display', text: 'Um quadro de instrumentos de 12,3″ e uma central de 14,9″ compõem a tela curva voltada ao motorista.', image: 'dash', alt: 'Painel curvo e bancos revestidos em couro Laranja Kyalami' },
  { title: 'Volante M', label: 'Comandos M1 e M2', text: 'Atalhos no volante recuperam ajustes personalizados. As aletas permitem comandar as trocas da transmissão M Steptronic.', image: 'steering', alt: 'Volante M com comandos vermelhos e painel digital do M4' },
  { title: 'Materiais', label: 'Full Merino e fibra de carbono', text: 'A textura da fibra de carbono contrasta com o couro Full Merino Laranja Kyalami. Os bancos esportivos M oferecem apoio lateral e ajustes elétricos.', image: 'trim', alt: 'Textura da fibra de carbono junto ao couro Laranja Kyalami no painel' },
  { title: 'Console', label: 'M Steptronic com Drivelogic', text: 'A alavanca de câmbio e os comandos M ficam reunidos junto ao controlador iDrive, ao alcance da mão direita.', image: 'gearbox', alt: 'Console com acabamento em fibra de carbono e couro Laranja Kyalami' },
]
export const technologies = [
  { title: 'M Setup e M Mode', text: 'Ajuste a resposta do motor, a suspensão, a direção e os freios. Use os botões M1 e M2 para recuperar suas combinações.' },
  { title: 'BMW Operating System 8.5', text: 'O BMW Curved Display reúne navegação, mídia e definições do veículo. Apple CarPlay e Android Auto integram o smartphone.' },
  { title: 'Driving Assistant Professional', text: 'O pacote reúne assistências para situações de condução, incluindo controle de cruzeiro adaptativo e apoio à manutenção de faixa.' },
  { title: 'Parking Assistant Plus', text: 'Câmeras ao redor da carroceria ajudam a visualizar o espaço em manobras de baixa velocidade.' },
  { title: 'Head-Up Display e Harman Kardon', text: 'O Head-Up Display projeta informações de condução no campo de visão. O sistema Harman Kardon cuida do áudio a bordo.' },
]
export const gallery = [
  {image:'csl-frente',title:'Três quartos dianteiro',alt:exterior[0].alt},
  {image:'csl-traseira',title:'Três quartos traseiro',alt:exterior[3].alt},
  {image:'csl-roda',title:'Roda e freio dianteiro',alt:exterior[2].alt},
  {image:'csl-capo',title:'Capô em fibra de carbono',alt:'Detalhe do capô de carbono e das linhas vermelhas do BMW M4 CSL'},
  {image:'csl-perfil',title:'Perfil',alt:exterior[1].alt},
  {image:'csl-cockpit',title:'Cockpit do CSL',alt:'Volante e bancos de fibra de carbono do BMW M4 CSL'},
]
