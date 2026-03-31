'use strict';

var mysql_query = require('../mysql/mysql_query');

//验证公司是否存在
module.exports.existsComp  = function(compName, compAlia, admi, callback) {
	console.log('compName='+compName);
	console.log('compAlia='+compAlia);
	console.log('admi='+admi);
	mysql_query('select 1 from wm_comp where (compName = ? or compAlia = ?) and admi <> ?;', [compName, compAlia,admi
	], callback);
};

//验证公司是否存在
module.exports.existsvipComp = function(compName, callback) {
	mysql_query('select tb.admi, tb.comp admicomp, ts.userAcco admiuserAcco, ts.name admiName from wm_comp tb '+
	'left join wm_user ts on tb.admi = ts.user '+
	'left join wm_VIP tw on tb.memb = tw.memb '+
	'where tb.compName=? and timestampDiff(DAY, now(), IFNULL(tw.endTime,\'2000-01-01\')) >= 0;', [compName], callback);
};

//创建公司
module.exports.newComp = function(admi, compName, compAlia, indu, port, phon, fax, addr, lice, auth, logo, callback) {
	mysql_query('insert into wm_comp (compName, compAlia, indu, port, phon, fax, addr, ' +
		'lice, auth, admi, enab, matcEnqu, matcCons, buy, logo) ' +
		'values (?, ?, ?, ?, ?, ?, ?, ' +
		'?, ?, ?, 0, 0, 0, 1, ?);', [compName, compAlia, indu, port, phon, fax, addr, lice, auth, admi, logo],
		function(err, result) {
			err || mysql_query('update wm_user set comp = ? where user = ? and comp = 0;', [result.insertId,
				admi
			]);
			callback(err, result);
		});
};

//修改公司
module.exports.editComp = function(admi, comp, compName, compAlia, EcompName, indu, port, phon, fax, addr, lice, auth,
	logo, callback) {
	mysql_query(
		'update wm_comp set CompName = ?, compAlia = ?, indu = ?, port = ?, phon = ?, fax = ?, addr = ?, lice = ?, auth = ?, logo = ? ' +
		'where comp = ? and admi = ?;', [compName, compAlia, EcompName, indu, port, phon, fax, addr, lice, auth,
			logo, comp, admi
		],
		callback);
};

//修改公司标注信息
module.exports.editCompOtherInfo = function(comp, admi, information, advinfo, callback) {
	console.log('comp='+comp);
	console.log('admi='+admi);
	console.log('information='+information);
	console.log('advinfo='+advinfo);
	
	mysql_query('update wm_comp set information = ?, advinfo = ? ' +
		'where comp = ? and admi = ?;', [information, advinfo, comp, admi],
		callback);
};

//修改公司信息
module.exports.editCompInfo = function(admi, comp, addr, phon, fax, logo, callback) {
	mysql_query('update wm_comp set addr = ?, phon = ?, fax = ?, logo = ? ' +
		'where comp = ? and admi = ?;', [addr, phon, fax, logo, comp, admi],
		callback);
};

module.exports.editCompAddr = function(comp, addr, callback) {
	console.log('comp=' + comp);
	console.log('addr=' + addr);
	mysql_query('update wm_comp set addr = ? where comp = ?;', [addr, comp],
		callback);
};

//修改公司开票信息
module.exports.editCompTax = function(admi, comp, invoicecompName, invoiceEcompName, invoiceAdd, invoiceEAdd,
	RMBbank, RMBbankNo, USDbank, USDbankNo, TaxNo, mailadd, IsGtaxpayer, callback) {
	console.log('invoicecompName=' + invoicecompName);
	mysql_query('update wm_comp set invoicecompName = ?, invoiceEcompName = ?, invoiceAdd = ?, invoiceEAdd = ?, ' +
		'RMBbank = ?, RMBbankNo = ?, USDbank = ?, USDbankNo = ?, TaxNo = ?, mailadd = ?, IsGtaxpayer = ? ' +
		'where comp = ? and admi = ?;', [invoicecompName, invoiceEcompName, invoiceAdd, invoiceEAdd,
			RMBbank, RMBbankNo, USDbank, USDbankNo, TaxNo, mailadd, IsGtaxpayer, comp, admi
		],
		callback);
};

//公司列表
module.exports.getComps = function(rowCount, pageIndex, compName, callback) {
	var param = [];
	var sql = 'select ta.comp, ta.compName, ta.compAlia, tk.checked compVip, tb.name induName, ta.addr, ta.phon, ' +
		'ta.fax, ta.lice, ta.auth, ta.enab, ta.port, td.portName, ta.comurl, ' +
		'case when now() >= ta.matchEnquFr and timestampDiff(DAY, now(), ta.matchEnquTo) >= 0 then 1 else 0 end matcEnqu, ' +
		'case when now() >= ta.matchConsFr and timestampDiff(DAY, now(), ta.matchConsTo) >= 0 then 1 else 0 end matcCons ' +
		'from wm_comp ta ' +
		'left join wm_indu tb on ta.indu = tb.indu ' +
		'left join wm_port td on ta.port = td.port ' +
		'left join wm_VIP tk on ta.comp = tk.comp and tk.checked = 1 and now() >= tk.startTime ' +
		'and timestampDiff(DAY, now(), tk.endTime) >= 0 ';
	if (compName) {
		sql += 'where ta.compName = ? ';
		param.push(compName);
	}
	if (rowCount) {
		sql += 'limit ?, ? ';
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//公司/用户搜索列表
module.exports.getCompsAlia = function(compAlia, callback) {
	compAlia = '%' + compAlia + '%';
	mysql_query('SELECT comp, 0 `user`, compName, compAlia, \'\' userAcco, \'\' `name` ' +
		'FROM wm_comp WHERE compAlia LIKE ? AND enab = 1 ' +
		'UNION SELECT 0 comp, `user`, compName, compAlia, userAcco, `name` ' +
		'FROM wm_user WHERE compAlia LIKE ? AND enab = 1 AND (comp = 0 OR comp IS NULL) ' +
		'UNION SELECT 0 comp, `user`, compName, compAlia, userAcco, `name` ' +
		'FROM wm_user WHERE (userAcco LIKE ? OR `name` LIKE ?) AND enab = 1 ' +
		'ORDER BY LENGTH(compAlia) LIMIT 10;', [compAlia, compAlia, compAlia, compAlia], callback);
};

//公司详情
module.exports.getComp = function(comp, callback) {
	mysql_query('select ta.comp, ta.compName, ta.compAlia, tk.VIPType, ta.indu, tb.name induName, ta.addr, ' +
		'ta.phon, ta.fax, ta.lice, ta.auth, ta.enab, tc.userAcco admiAcco, tc.name adminame, ta.port, td.portName, ta.logo, ' +
		'ta.membNum, IF(NOW()>=ta.matchEnquFr AND DATEDIFF(NOW(),ta.matchEnquTo) <= 0,1,0) matcEnqu, ' +
		'IFNULL(ta.comborndate,\'\') comborndate, ta.compernum, ta.joining, ta.award, '+
		'IF(NOW()>=ta.matchConsFr AND DATEDIFF(NOW(),ta.matchConsTo) <= 0,1,0) matcCons, ta.warn, ta.certNo, ' +
		'ta.comurl, ta.logostr, IFNULL(ta.video,\'\') video, ta.QREnable, ta.QRCodestr, IFNULL(tk.endTime,\'\') endTime, ' +
		'IFNULL(ta.WmbbplatUser,0) WmbbplatUser, IFNULL(tq.name,\'\') wmbbname, IFNULL(tq.email,\'\') wmbbemail, ' +
		'IFNULL(tq.mobi,\'\') wmbbmobi, IFNULL(tq.QRCodestr,\'\') wmbbQRCodestr, '+
		'tv.remark, ta.advinfo, ta.information from wm_comp ta ' +
		'left join wm_indu tb on ta.indu = tb.indu ' +
		'inner join wm_user tc on ta.admi = tc.user ' +
		'left join wm_port td on ta.port = td.port ' +
		'left join wm_VIP tk on ta.admi = tk.user and tk.checked = 1 and now() >= tk.startTime ' +
		'and timestampDiff(DAY, now(), tk.endTime) >= 0 ' +
		'AND tk.memb IN (select max(memb) memb from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'left join wm_VIPremark tv on tk.VIPType = tv.VIPType ' +
		'LEFT JOIN wm_platUser tq ON ta.WmbbplatUser = tq.platUser '+
		'where ta.comp = ?;', [comp], callback);
};


//修改video
module.exports.chgvideo = function(comp, video, callback) {
	console.log('video='+video);
	console.log('comp='+comp);
	var sql = '';
	var param = [];
	sql = 'UPDATE wm_comp SET video = ? WHERE comp = ?;';
	param.push(video, comp);
	mysql_query(sql, param, callback);
};

module.exports.getcompCount = function(comp, callback) {
	mysql_query('SELECT COUNT(comppic) AS totalRows FROM wm_comppic WHERE comp= ?;', [comp], callback);
};

module.exports.getcomppic = function(pageIndex, comp, callback) {
	console.log('pageIndex='+pageIndex);
	console.log('comp='+comp);
	var param = [];
	var sql = 'SELECT comppic,pictype,picstr,remark FROM wm_comppic WHERE comp= ? ';
	sql += 'limit ?, 1 ';
	if (!pageIndex) {
		pageIndex = 1;
	}
	param.push(comp);
	param.push(pageIndex - 1);
	sql += ';';	
	mysql_query(sql, param, callback);
};

module.exports.getcomppics = function(comp, callback) {
	console.log('comp='+comp);
	var param = [];
	var sql = 'SELECT comppic,pictype,picstr,remark FROM wm_comppic WHERE comp= ?;';
	param.push(comp);
	mysql_query(sql, param, callback);
};
