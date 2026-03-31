'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getCusprotCount = function(CompanyName, platUser, callback) {
	var param = [];
	var sql = 'SELECT COUNT(Cusprot) AS totalRows FROM wm_Cusprot WHERE (IFNULL(platUser,0)=? OR IFNULL(enable,0)=0) ';
	param.push(platUser);
	if (CompanyName) {
		CompanyName='%'+CompanyName+'%';
		sql+='AND CompanyName like ? ';
		param.push(CompanyName);
	}
	sql+=';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getCusprots = function(rowCount, pageIndex, CompanyName, platUser, callback) {
	var param = [];
	var sql = 'SELECT ta.Cusprot, ta.CompanyName, ta.platUser, tb.name platUserName, ta.Remark, '+
	'ta.enable, ta.createdate, ta.updatedate, ta.reason FROM wm_Cusprot ta '+
	'LEFT JOIN wm_platUser tb ON ta.platUser = tb.platUser WHERE (IFNULL(ta.platUser,0)=? OR IFNULL(ta.enable,0)=0) ';
	param.push(platUser);
	if (CompanyName) {
		CompanyName='%'+CompanyName+'%';
		sql+='AND ta.CompanyName like ? ';
		param.push(CompanyName);
	}
	if (rowCount && rowCount != 0) {
		sql += 'limit ?, ? ';
		if (!pageIndex) {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//验证存在性
module.exports.existsCusprot = function(CompanyName, callback) {
	mysql_query('SELECT 1 FROM wm_Cusprot WHERE CompanyName = ? UNION ALL SELECT 1 FROM wm_comp WHERE compName = ?;', [CompanyName,CompanyName], callback);
};

//验证保护期
module.exports.existsProCusprot = function(CompanyName, callback) {
	mysql_query('SELECT 1 FROM wm_Cusprot WHERE CompanyName = ? AND enable =1 AND DATEDIFF(NOW(),createdate) <= 30;', [CompanyName], callback);
};

//新建
module.exports.newCusprot = function(CompanyName,platUser,Remark, callback) {
	mysql_query('INSERT INTO wm_Cusprot (CompanyName,platUser,Remark,enable,createdate,updatedate) VALUES (?,?,?,1,Now(),Now());', [CompanyName,platUser,Remark], callback);
};

//修改
module.exports.editCusprot = function(Cusprot, CompanyName, Remark, callback) {
	mysql_query('UPDATE wm_Cusprot SET `CompanyName`=?,Remark=? WHERE Cusprot=?;', [CompanyName, Remark, Cusprot], callback);
};

//启用
module.exports.EnableCusprot = function(Cusprot, platUser, callback) {
	mysql_query('UPDATE wm_Cusprot SET enable=1,platUser=?,updatedate=Now() WHERE Cusprot=? AND enable=0;', [platUser, Cusprot], callback);
};

//禁用
module.exports.UnEnableCusprot = function(Cusprot, reason, callback) {
	mysql_query('UPDATE wm_Cusprot SET enable=0, reason=? WHERE Cusprot=? AND enable=1;', [reason, Cusprot], callback);
};

//批量禁用
module.exports.batchCusprot = function(callback) {
	mysql_query('UPDATE wm_Cusprot SET enable=0 WHERE DATEDIFF(NOW(), updatedate) > 30 AND enable=1;', [], callback);
};


